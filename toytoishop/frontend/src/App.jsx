import React, { Suspense } from "react";
import { RouterProvider } from "react-router-dom";
import { createAppRouter } from "./routers";
import LoadingSkeleton from "./shared/components/Loaders/LoadingSkeleton";
import ErrorBoundary from "./shared/components/ErrorBoundary";
import NotificationContainer from "./shared/components/Feedback/NotificationContainer";

function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingSkeleton />}>
        <RouterProvider router={createAppRouter()} />
        <NotificationContainer />
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
