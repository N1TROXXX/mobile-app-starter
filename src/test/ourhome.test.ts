import { describe, expect, it } from "vitest";
import { totals, parseAmount, accountBalance, parseCsv, type Tx } from "../lib/household/finance";
import { occursOn, weekdayIndex, pregnancyWeek } from "../lib/household/time";
const tx=(type:Tx["type"],amountMinor:number,extra:Partial<Tx>={}):Tx=>({id:"test",type,amountMinor,occurredOn:"2026-12-29",title:"",categoryId:null,accountId:null,toAccountId:null,scope:"shared",ownerUserId:null,...extra});
describe("OurHome household rules",()=>{
 it("excludes transfers from household income and expenses",()=>{expect(totals([tx("income",100050),tx("expense",10000),tx("transfer",50000)],"2026-12-01","2026-12-31")).toEqual({income:100050,expense:10000,balance:90050});});
 it("moves transfers between balances without changing total money",()=>{const rows=[tx("transfer",50000,{accountId:"a",toAccountId:"b"})];expect(accountBalance("a",100000,rows)).toBe(50000);expect(accountBalance("b",0,rows)).toBe(50000);});
 it("stores monetary precision as whole öre",()=>{expect(parseAmount("1 249,50 kr")).toBe(124950);expect(parseAmount("0.01")).toBe(1);});
 it("imports a negative bank amount as an expense",()=>{expect(parseCsv("date,amount,title\n2026-12-29,-249.50,ICA").rows[0]?.amountMinor).toBe(24950);expect(parseCsv("date,amount\n2026-12-29,-249.50").rows[0]?.type).toBe("expense");});
 it("starts weeks on Monday",()=>{expect(weekdayIndex("2026-12-28")).toBe(0);});
 it("repeats monthly on the last valid day in a shorter month",()=>{expect(occursOn("2026-01-31","monthly",null,"2026-02-28")).toBe(true);});
 it("uses the due date to calculate pregnancy weeks",()=>{expect(pregnancyWeek("2027-03-10","2026-12-30")?.week).toBe(30);});
});
