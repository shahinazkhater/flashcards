import "express";

declare module "express-serve-static-core" {
  interface Request {
    userId: number;
  }
}
import "express";

declare global {
  namespace Express {
    interface Request {
      user?:  {id : number;}  
      requestId?: string;
    }
  }
}