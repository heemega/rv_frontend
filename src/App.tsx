import { Route, Routes, Navigate, useLocation} from "react-router-dom";
// import Homepage from "./pages/Homepage";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import { Dashboard } from "./pages/Dashboard";
import { Contacts } from "./pages/contacts/Contacts.tsx";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { PublicClientApplication } from "@azure/msal-browser";
import { MsalProvider } from "@azure/msal-react";
import { msalConfig } from "./configs/microsoft";
import { PayWall } from "./pages/PayWall";
import { SuccessfulPayment } from "./pages/SuccessfulPayment";
import { CanceledPayment } from "./pages/CancelledPayment";
import { GetStarted } from "./pages/GetStarted";
import { Terms } from "./pages/Terms";
import { DataPrivacy } from "./pages/DataPrivacy";
import { Imprints } from "./pages/Imprints";
import { DPA } from "./pages/DPA";
import { UserSequence } from "./pages/UserSequence";
import SignUpComponent from "./components/getStarted/SignUp";
import SignUpMarketing from "./components/getStarted/SignUpEmail.tsx";
import { ContactsReview } from "./pages/contacts/ContactsReview.tsx";
import { ImportContacts } from "./pages/contacts/ImportContacts.tsx";
import { DashboardHomePage } from "./pages/DashboardHomePage.tsx";
import { Deals } from "./pages/Deals.tsx";
import SettingsPage from "./pages/SettingsPage.tsx";
import AcceptInvite from "./pages/AcceptInvite.tsx";
import ResetPassword from "./pages/ResetPassword";
import ComingSoon from "./pages/ComingSoon.tsx";
import MonthlyLeads from "./pages/americanCentury/MonthlyLeads.tsx";
import { ACIPage } from "./pages/americanCentury/ACIPage.tsx";
import { ACIPage3 } from "./pages/americanCentury/ACIPage3.tsx";

import { SharedLeads } from "./pages/SharedLeads";
import AdminLayout from "./components/admin/AdminLayout.tsx";
import AdminProtectedRoute from "./components/admin/AdminProtectedRoute.tsx";
import AdminCompanies from "./pages/admin/AdminCompanies.tsx";
import AdminGeneralLeads from "./pages/admin/AdminGeneralLeads.tsx";
import AdminLeads from "./pages/admin/AdminLeads.tsx";
import AdminLogin from "./pages/admin/AdminLogin.tsx";
import AdminUserDetails from "./pages/admin/AdminUserDetails.tsx";
import AdminUsers from "./pages/admin/AdminUsers.tsx";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import { Blog } from "./pages/Blog";
import AdminBlogs from "./pages/admin/AdminBlogs.tsx";
import AdminBlogEditor from "./pages/admin/AdminBlogEditor.tsx";
import BlogPost from "./pages/BlogPost.tsx";
import { useEffect } from "react";
import { pushToDataLayer } from "./utils/gtm.ts";
import AdminInviteUsers from "./pages/admin/AdminInviteUsers.tsx";
import { Pricing } from "./pages/Pricing.tsx";
import { Companies } from "./pages/Companies.tsx";
import {useCustomerPreferences} from "./hooks/useCustomerPreferences.ts";
function App() {
  const msalInstance = new PublicClientApplication(msalConfig);
  const location = useLocation();
  useEffect(() => {
    pushToDataLayer("page_view", {
      page_path: location.pathname + location.search,
      page_title: document.title,
    });
  }, [location]);

  const { getCustomerPreferences } = useCustomerPreferences();
  useEffect(() => {
    const initializePreferences = async () => {
      const token = localStorage.getItem("token");

      // Only fetch preferences if user is authenticated
      if (token) {
        try {
          await getCustomerPreferences();
        } catch (error) {
          console.warn('Failed to load user preferences:', error);
          // If token is invalid, user will be redirected to signin
        }
      }
      // If no token, just use the default language or browser language
    };

    initializePreferences();
  }, [getCustomerPreferences]);


  return (
    <GoogleOAuthProvider clientId={`${import.meta.env.VITE_GOOGLE_CLIENT_ID}`}>
      <MsalProvider instance={msalInstance}>
          <Routes>
            <Route path="/" index element={<GetStarted />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/get-started" element={<GetStarted />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/sign-up" element={<SignUpComponent />} />
            <Route path="/sign-up-email" element={<SignUpMarketing />} />
            <Route path="/dashboard" element={<DashboardHomePage />} />
            <Route path="/leads" element={<Dashboard />} />
            <Route path="/companies" element={<Companies />} />
            <Route path="/shared-leads/:token" element={<SharedLeads />} />
            <Route path="/contacts" element={<Contacts />} />
            <Route path="/deals" element={<Deals />} />
            <Route path="/contacts/review" element={<ContactsReview />} />
            <Route path="/contacts/import" element={<ImportContacts />} />
            <Route path="/settings" element={<SettingsPage userRole={"admin"} />}/>
            <Route path="/coming-soon" element={<ComingSoon />} />
            <Route path="/monthly" element={<MonthlyLeads />} />
            <Route path="/aci3" element={<ACIPage3 />} />
            <Route path="/invest" element={<ACIPage />} />
            <Route path="/accept-invite" element={<AcceptInvite />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/pay" element={<PayWall />} />
            <Route path="/successful-payment" element={<SuccessfulPayment />} />
            <Route path="/cancel-payment" element={<CanceledPayment />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/data-privacy" element={<DataPrivacy />} />
            <Route path="/imprint" element={<Imprints />} />
            <Route path="/dpa" element={<DPA />} />
            <Route path="/user-sequence/:id" element={<UserSequence />} />

            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route path="users" element={<AdminUsers />} />
                <Route path="analytics" element={<AdminAnalytics />} />
                <Route path="users/:id" element={<AdminUserDetails />} />
                <Route path="leads" element={<AdminGeneralLeads />} />
                <Route path="lead-generator" element={<AdminLeads />} />
                <Route path="companies" element={<AdminCompanies />} />
                <Route path="blogs" element={<AdminBlogs />} />
                <Route path="blogs/new" element={<AdminBlogEditor />} />
                <Route path="blogs/:id" element={<AdminBlogEditor />} />
                {/* Redirect /admin to /admin/analytics */}
                <Route index element={<Navigate to="analytics" replace />} />
                <Route path="invite-user" element={<AdminInviteUsers />} />
              </Route>
            </Route>
          </Routes>
      </MsalProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
