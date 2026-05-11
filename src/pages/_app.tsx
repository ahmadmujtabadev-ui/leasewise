import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { Provider } from "react-redux";
import { store } from "@/redux/store";
import ls from "localstorage-slim";
import BillingGateModal from "@/components/billing/BillingGateModal";
import { useEffect } from "react";
import * as billingThunks from "@/services/billing/asyncThunk";
import "react-datepicker/dist/react-datepicker.css";

function AppBoot() {
  useEffect(() => {
    const token = ls.get("access_token", { decrypt: true });
    if (token) {
      console.log("working")
      store.dispatch(billingThunks.fetchPurchasedPlansAsync() );
    }
  }, []);

  return null;
}

export default function App({ Component, pageProps }: AppProps) {
  return (
    <Provider store={store}>
      <AppBoot />
      <Component {...pageProps} />
      <BillingGateModal />
    </Provider>
  );
}
 