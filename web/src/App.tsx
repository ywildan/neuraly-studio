import { useRoute } from "./lib/router";
import { StoreProvider } from "./lib/store";
import { ToastProvider } from "./lib/toast";
import { Footer, Header } from "./components/Layout";
import ServiceClosedPopup from "./components/ServiceClosedPopup";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import OrderNew from "./pages/OrderNew";
import OrderDetail from "./pages/OrderDetail";
import { AdminList, AdminOrder } from "./pages/Admin";
import NotFound from "./pages/NotFound";
import Terms from "./pages/Terms";
import BuyCredit from "./pages/BuyCredit";
import Campaign from "./pages/Campaign";

function Routes() {
  const path = useRoute();
  let m: RegExpExecArray | null;

  if (path === "/") return <Landing />;
  if (path === "/login") return <Auth />;
  if (path === "/register") return <Auth />;
  if (path === "/syarat" || path === "/terms") return <Terms />;
  if (path === "/beli-kredit") return <BuyCredit />;
  if (path === "/campaign") return <Campaign />;
  if (path === "/dashboard") return <Dashboard />;
  if (path === "/order/new") return <OrderNew />;
  if ((m = /^\/order\/(NS-\d+)$/.exec(path))) return <OrderDetail id={m[1]} />;
  if (path === "/admin") return <AdminList />;
  if ((m = /^\/admin\/order\/(NS-\d+)$/.exec(path))) return <AdminOrder id={m[1]} />;
  return <NotFound />;
}

export default function App() {
  const path = useRoute();
  const bare = path === "/login" || path === "/register";
  return (
    <StoreProvider>
      <ToastProvider>
        <Header />
        <main>
          <Routes />
        </main>
        {(path === "/" || path === "/dashboard" || path === "/order/new") && <ServiceClosedPopup key={path} path={path} />}
        {!bare && <Footer />}
      </ToastProvider>
    </StoreProvider>
  );
}
