import { Link, Navigate, Route, Routes } from "react-router-dom";
import { Compass } from "lucide-react";
import Layout from "./components/Layout";
import AuthLayout from "./components/AuthLayout";
import RequireAuth from "./components/RequireAuth";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Find from "./pages/Find";
import RequestDetails from "./pages/RequestDetails";
import RequestMessage from "./pages/RequestMessage";
import RequestStatus from "./pages/RequestStatus";
import Inbox from "./pages/Inbox";
import History from "./pages/History";
import Profile from "./pages/profile/Profile";
import ProfileSetup from "./pages/profile/ProfileSetup";
import ProfileEdit from "./pages/profile/ProfileEdit";
import Settings from "./pages/settings/Settings";
import Account from "./pages/settings/Account";
import Notifications from "./pages/settings/Notifications";
import Appearance from "./pages/settings/Appearance";
import Privacy from "./pages/settings/Privacy";
import { EmptyState } from "./components/ui";

export default function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Login mode="register" />} />
      </Route>

      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="find" element={<Find />} />
        <Route element={<RequireAuth />}>
          <Route path="request/details" element={<RequestDetails />} />
          <Route path="request/message" element={<RequestMessage />} />
          <Route path="request/:id" element={<RequestStatus />} />
          <Route path="inbox" element={<Inbox />} />
          <Route path="history" element={<History />} />
          <Route path="profile" element={<Profile />} />
          <Route path="profile/setup" element={<ProfileSetup />} />
          <Route path="profile/edit" element={<ProfileEdit />} />
          <Route path="settings" element={<Settings />}>
            <Route path="account" element={<Account />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="appearance" element={<Appearance />} />
            <Route path="privacy" element={<Privacy />} />
          </Route>
          <Route path="donor" element={<Navigate to="/profile" replace />} />
        </Route>
        <Route path="*" element={
          <div className="mx-auto max-w-md pt-10">
            <EmptyState icon={Compass} title="Page not found" action={<Link to="/" className="btn btn-primary w-full">Go home</Link>}>
              The page you're looking for doesn't exist or has moved.
            </EmptyState>
          </div>
        } />
      </Route>
    </Routes>
  );
}
