import 'dotenv/config';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {PrismaClient} from '@prisma/client';

const cwd=fileURLToPath(new URL('../',import.meta.url));
const migrations=[
  "20260902143000_employee_skills_roles",
  "20260902160000_company_settings",
  "20260902163000_branches_number_sequences",
  "20260902170000_settings_catalogues",
  "20260902180000_workflow_configuration",
  "20260902183000_vendor_deliverables_invoices",
  "20260902200000_supplier_invoice_purchasing_link",
  "20260903200000_notifications",
  "20261206090000_website_content",
  "20261206120000_website_media"
];
function run(args){
 const result=spawnSync(process.execPath,args,{cwd,stdio:'inherit',env:process.env});
 if(result.error||result.status!==0)throw Error('Initialization step failed. Stop and inspect the database; never reset or rerun blindly.');
}
if(process.env.NODE_ENV!=='production'||process.env.KANDYADS_INITIALIZE_EMPTY_DB!=='true')throw Error('Explicit production and empty-database initialization authorization required');
const email=process.env.KANDYADS_ADMIN_EMAIL?.trim();
const password=process.env.KANDYADS_ADMIN_PASSWORD;
if(!email||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||!password||password.length<16||password.length>200||password==='ChangeMe!123')throw Error('Configure the initial administrator email and a unique 16–200 character password before initializing');
if(!process.env.DATABASE_URL||!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32)throw Error('Production database and strong JWT secret are required');
const prisma=new PrismaClient();
try{
 const tables=await prisma.$queryRaw`SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE()`;
 if(tables.length!==0)throw Error('Database is not empty. Refusing initialization; use a reviewed migration/import procedure instead.');
}finally{await prisma.$disconnect()}
run(['node_modules/prisma/build/index.js','db','push','--skip-generate','--schema','prisma/schema.prisma']);
for(const migration of migrations)run(['node_modules/prisma/build/index.js','db','execute','--schema','prisma/schema.prisma','--file','prisma/migrations/'+migration+'/migration.sql']);
run(['scripts/bootstrap-production.mjs']);
console.log('Fresh database initialized. Remove the pre-deploy initialization command and temporary admin credentials before subsequent deployments.');
