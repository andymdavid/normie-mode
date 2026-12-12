declare module 'bun:sqlite' {
 export class Database {
  constructor(path:string,options?:{create?:boolean});
  exec(sql:string):void;
  query(sql:string):{get(...args:unknown[]):any;all(...args:unknown[]):any[];run(...args:unknown[]):unknown};
  transaction<T>(callback:()=>T):()=>T;
  close():void;
 }
}
