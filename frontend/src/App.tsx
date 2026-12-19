import React from "react";
import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { SiteProvider } from "./context/SiteContext";
import { ProtectedRoute } from "./components/admin/ProtectedRoute";
import { ErrorBoundary } from "./components/shared/ErrorBoundary";
import { Footer } from "./components/shared/Footer";
import { Navbar } from "./components/shared/Navbar";
import { AboutPage } from "./pages/AboutPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { AdminLoginPage } from "./pages/AdminLoginPage";
import { ClassPage } from "./pages/ClassPage";
import { ClassSectionPage } from "./pages/ClassSectionPage";
import { ContactPage } from "./pages/ContactPage";
import { CSActivitiesPage } from "./pages/cs/CSActivitiesPage";
import { CSGalleryPage } from "./pages/cs/CSGalleryPage";
import { CSInnovatorsPage } from "./pages/cs/CSInnovatorsPage";
import { CSProjectsPage } from "./pages/cs/CSProjectsPage";
import { CSDepartmentPage } from "./pages/CSDepartmentPage";
import { ExhibitionGalleryPage } from "./pages/exhibition/ExhibitionGalleryPage";
import { ExhibitionParticipantsPage } from "./pages/exhibition/ExhibitionParticipantsPage";
import { ExhibitionSubjectsPage } from "./pages/exhibition/ExhibitionSubjectsPage";
import { ExhibitionPage } from "./pages/ExhibitionPage";
import { GalleryPage } from "./pages/GalleryPage";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProjectDetailPage } from "./pages/ProjectDetailPage";
import { SchoolVirtualTourPage } from "./pages/SchoolVirtualTourPage";
import { VirtualTourPage } from "./pages/VirtualTourPage";

const PublicLayout: React.FC = () => (
  <div className="flex min-h-screen flex-col">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SiteProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Website */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/virtual-tour" element={<SchoolVirtualTourPage />} />
                <Route path="/cs-department" element={<CSDepartmentPage />} />
                <Route path="/cs-department/projects" element={<CSProjectsPage />} />
                <Route path="/cs-department/innovators" element={<CSInnovatorsPage />} />
                <Route path="/cs-department/gallery" element={<CSGalleryPage />} />
                <Route path="/cs-department/activities" element={<CSActivitiesPage />} />
                <Route path="/cs-department/virtual-tour" element={<VirtualTourPage />} />
                <Route path="/cs-department/:classSlug/:sectionSlug" element={<ClassSectionPage />} />
                <Route path="/exhibition" element={<ExhibitionPage />} />
                <Route path="/exhibition/subjects" element={<ExhibitionSubjectsPage />} />
                <Route path="/exhibition/gallery" element={<ExhibitionGalleryPage />} />
                <Route path="/exhibition/participants" element={<ExhibitionParticipantsPage />} />
                <Route path="/exhibition/:classSlug" element={<ClassPage />} />
                <Route path="/project/:projectSlug" element={<ProjectDetailPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Admin Portal */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </SiteProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;
