import Fastify, { type FastifyError } from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import sensible from '@fastify/sensible';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { env, corsOrigins } from './config/env.js';
import {verifyDatabase,verifyMediaStorage} from './lib/production-readiness.js';
import { registerAuthGuard } from './modules/auth/auth.guard.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { auditRoutes } from './modules/audit/audit.routes.js';
import { dashboardRoutes } from './modules/dashboard/dashboard.routes.js';
import { notificationsRoutes } from './modules/notifications/notifications.routes.js';
import { leadsRoutes } from './modules/leads/leads.routes.js';
import { clientsRoutes } from './modules/clients/clients.routes.js';
import { enquiriesRoutes } from './modules/enquiries/enquiries.routes.js';
import { quotesRoutes } from './modules/quotes/quotes.routes.js';
import { projectsRoutes } from './modules/projects/projects.routes.js';
import { servicesRoutes } from './modules/services/services.routes.js';
import { jobsRoutes } from './modules/jobs/jobs.routes.js';
import { jobApprovalsRoutes } from './modules/job-approvals/job-approvals.routes.js';
import { tasksRoutes } from './modules/tasks/tasks.routes.js';
import { employeesRoutes } from './modules/employees/employees.routes.js';
import { employeeCapabilitiesRoutes } from './modules/employee-capabilities/employee-capabilities.routes.js';
import { hoursReportRoutes } from './modules/reports/hours-report.routes.js';
import { publicQuoteEstimatorRoutes } from './modules/public/public-quote-estimator.routes.js';
import { timeTrackingRoutes } from './modules/time-tracking/time.routes.js';
import { materialsRoutes } from './modules/materials/materials.routes.js';
import { inventoryRoutes } from './modules/inventory/inventory.routes.js';
import { vendorsRoutes } from './modules/vendors/vendors.routes.js';
import { outsourcingRoutes } from './modules/outsourcing/outsourcing.routes.js';
import { expensesRoutes } from './modules/expenses/expenses.routes.js';
import { purchasingRoutes } from './modules/purchasing/purchasing.routes.js';
import { profitabilityRoutes } from './modules/profitability/profitability.routes.js';
import { installationsRoutes } from './modules/installations/installations.routes.js';
import { financeRoutes } from './modules/finance/finance.routes.js';
import { settingsRoutes } from './modules/settings/settings.routes.js';
import { workflowConfigRoutes } from './modules/workflow/workflow-config.routes.js';
import { loadWorkflowConfiguration } from './modules/workflow/workflow.config.js';
import { approvalsRoutes } from './modules/approvals/approvals.routes.js';
import { attachmentsRoutes } from './modules/attachments/attachments.routes.js';

import { websiteContentRoutes } from './modules/website-content/website-content.routes.js';

import { websiteMediaRoutes } from './modules/website-media/website-media.routes.js';

export function buildApp(){
  const app=Fastify({logger:true,trustProxy:env.NODE_ENV==='production',requestIdHeader:'x-request-id',genReqId:()=>randomUUID()});
  app.register(cors,{origin:corsOrigins,credentials:true,methods:['GET','HEAD','POST','PUT','PATCH','DELETE','OPTIONS']});app.register(sensible);app.register(jwt,{secret:env.JWT_SECRET});
  app.get('/health',async()=>({status:'ok',service:'kandy-ads-backend',environment:env.NODE_ENV,timestamp:new Date().toISOString()}));
  app.get('/ready',async(request,reply)=>{try{await verifyDatabase();await verifyMediaStorage();return {status:'ok',database:'reachable',media:'writable'};}catch(error){request.log.error({err:error},'Readiness failed');return reply.code(503).send({status:'unavailable'});}});
  app.get('/api/v1',async()=>({name:'Kandy Ads Operations API',version:'v1'}));
  registerAuthGuard(app);app.register(authRoutes);app.register(auditRoutes);app.register(dashboardRoutes);app.register(notificationsRoutes);app.register(leadsRoutes);app.register(clientsRoutes);app.register(enquiriesRoutes);app.register(quotesRoutes);app.register(projectsRoutes);app.register(servicesRoutes);app.register(jobsRoutes);app.register(jobApprovalsRoutes);app.register(tasksRoutes);app.register(employeesRoutes);app.register(employeeCapabilitiesRoutes);app.register(hoursReportRoutes);app.register(publicQuoteEstimatorRoutes);app.register(timeTrackingRoutes);app.register(materialsRoutes);app.register(inventoryRoutes);app.register(vendorsRoutes);app.register(outsourcingRoutes);app.register(expensesRoutes);app.register(purchasingRoutes);app.register(profitabilityRoutes);app.register(installationsRoutes);app.register(financeRoutes);app.register(settingsRoutes);app.register(workflowConfigRoutes);app.register(approvalsRoutes);app.register(attachmentsRoutes);app.register(websiteContentRoutes);app.register(websiteMediaRoutes);app.addHook('onReady',async()=>{if(env.NODE_ENV==='production'){await verifyDatabase();await verifyMediaStorage();}await loadWorkflowConfiguration();});
  app.setErrorHandler((error,request,reply)=>{if(error instanceof z.ZodError){request.log.warn({error},'Request validation failed');return reply.status(400).send({error:{code:'VALIDATION_ERROR',message:'Request validation failed',details:error.issues,requestId:request.id}});}const fastifyError=error as FastifyError;request.log.error(fastifyError);const status=fastifyError.statusCode&&fastifyError.statusCode>=400?fastifyError.statusCode:500;return reply.status(status).send({error:{code:fastifyError.code??'INTERNAL_ERROR',message:status>=500&&env.NODE_ENV==='production'?'Unexpected server error':fastifyError.message??'Unexpected server error',requestId:request.id}});});return app;
}