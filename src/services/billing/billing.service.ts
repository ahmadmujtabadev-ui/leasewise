import { HttpService } from "@/services";
import { billingEndpoints } from "./endpoint";

class BillingService extends HttpService {
  createSession = (body: Record<string, unknown>) => this.post(billingEndpoints.createSession, body);
  getPurchases = () => this.get(billingEndpoints.purchases, {});
  getPurchasedPlans = () => this.get(billingEndpoints.purchasedPlans, {});
}

export const billingService = new BillingService();
