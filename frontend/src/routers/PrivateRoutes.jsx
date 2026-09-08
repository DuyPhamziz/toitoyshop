import React from "react";
import RequireAdmin from "./RequireAdmin";
import RequireBackoffice from "./RequireBackoffice";
import { Navigate } from "react-router-dom";
import { useApp } from "../app/providers/useApp";

const AdminLayout = React.lazy(() => import("../app/layouts/AdminLayout"));
const DashboardPage = React.lazy(() => import("../pages/admin/dashboard/Dashboard"));
const CategoryPage = React.lazy(() => import("../pages/admin/managerCaterogy/ManagerCaterogy"));
const ProductListPage = React.lazy(() => import("../features/admin/pages/product/ProductList"));
const CreateProductPage = React.lazy(() => import("../features/admin/pages/product/CreateProduct"));
const EditProductPage = React.lazy(() => import("../features/admin/pages/product/EditProduct"));
const OrderPage = React.lazy(() => import("../pages/admin/managerOrder/ManagerOrder"));
const CustomerPage = React.lazy(() => import("../pages/admin/managerCustomer/ManagerCustomer"));
const AnalyticsPage = React.lazy(() => import("../pages/admin/analytics/Analytics"));
const SettingsPage = React.lazy(() => import("../pages/admin/settings/Settings"));
const SystemMonitorPage = React.lazy(() => import("../pages/admin/system/SystemMonitor"));
const PaymentMonitorPage = React.lazy(() => import("../pages/admin/payments/PaymentMonitor"));
const BannerPage = React.lazy(() => import("../pages/admin/managerBanner/ManagerBanner"));
const ReceiptListPage = React.lazy(() => import("../pages/admin/inventory/ReceiptList"));
const ReceiptCreatePage = React.lazy(() => import("../pages/admin/inventory/ReceiptCreate"));
const ReceiptDetailPage = React.lazy(() => import("../pages/admin/inventory/ReceiptDetail"));
const SupplierListPage = React.lazy(() => import("../pages/admin/inventory/SupplierList"));
const PromotionListPage = React.lazy(() => import("../pages/admin/promotions/PromotionList"));
const PromotionCreatePage = React.lazy(() => import("../pages/admin/promotions/PromotionCreate"));
const PromotionEditPage = React.lazy(() => import("../pages/admin/promotions/PromotionEdit"));
const RecommendationManagerPage = React.lazy(() => import("../pages/admin/recommendation/RecommendationManager"));
const CommentModerationPage = React.lazy(() => import("../pages/admin/comments/CommentModeration"));

function BackofficeLanding() {
    const { isAdmin, isStaff } = useApp();

    if (isStaff) {
        return <Navigate to="/staff/dashboard" replace />;
    }

    if (isAdmin) {
        return <Navigate to="/admin/dashboard" replace />;
    }

    return <Navigate to="/" replace />;
}

const PrivateRoutes = [
    {
        path: "/admin",
        element: (
            <RequireBackoffice>
                <AdminLayout/>
            </RequireBackoffice>
        ),
        children: [
            {
                index: true,
                element: <BackofficeLanding/>,
            },
            {
                path: "categories",
                element: <RequireBackoffice><CategoryPage/></RequireBackoffice>,
            },
            {
                path: "products",
                element: <RequireBackoffice><ProductListPage/></RequireBackoffice>,
            },
            {
                path: "products/create",
                element: <RequireBackoffice><CreateProductPage/></RequireBackoffice>,
            },
            {
                path: "products/edit/:id",
                element: <RequireBackoffice><EditProductPage/></RequireBackoffice>,
            },
            {
                path: "orders",
                element: <RequireBackoffice><OrderPage/></RequireBackoffice>,
            },
            {
                path: "banners",
                element: <RequireBackoffice><BannerPage/></RequireBackoffice>,
            },
            {
                path: "receipts",
                element: <RequireBackoffice><ReceiptListPage/></RequireBackoffice>,
            },
            {
                path: "receipts/create",
                element: <RequireBackoffice><ReceiptCreatePage/></RequireBackoffice>,
            },
            {
                path: "receipts/:id",
                element: <RequireBackoffice><ReceiptDetailPage/></RequireBackoffice>,
            },
            {
                path: "suppliers",
                element: <RequireBackoffice><SupplierListPage/></RequireBackoffice>,
            },
            {
                path: "promotions",
                element: <RequireBackoffice><PromotionListPage/></RequireBackoffice>,
            },
            {
                path: "promotions/create",
                element: <RequireBackoffice><PromotionCreatePage/></RequireBackoffice>,
            },
            {
                path: "promotions/:id/edit",
                element: <RequireBackoffice><PromotionEditPage/></RequireBackoffice>,
            },
            {
                path: "comments",
                element: <RequireBackoffice><CommentModerationPage/></RequireBackoffice>,
            },
            {
                path: "dashboard",
                element: <RequireAdmin><DashboardPage/></RequireAdmin>,
            },
            {
                path: "customers",
                element: <RequireAdmin><CustomerPage/></RequireAdmin>,
            },
            {
                path: "users",
                element: <RequireAdmin><CustomerPage/></RequireAdmin>,
            },
            {
                path: "analytics",
                element: <RequireAdmin><AnalyticsPage/></RequireAdmin>,
            },
            {
                path: "system",
                element: <RequireAdmin><SystemMonitorPage/></RequireAdmin>,
            },
            {
                path: "payments",
                element: <RequireAdmin><PaymentMonitorPage/></RequireAdmin>,
            },
            {
                path: "settings",
                element: <RequireAdmin><SettingsPage/></RequireAdmin>,
            },
            {
                path: "recommendations",
                element: <RequireAdmin><RecommendationManagerPage/></RequireAdmin>,
            }
        ]
    }
    ,
    {
        path: "/staff",
        element: (
            <RequireBackoffice>
                <AdminLayout/>
            </RequireBackoffice>
        ),
        children: [
            {
                index: true,
                element: <Navigate to="/staff/dashboard" replace />,
            },
            {
                path: "dashboard",
                element: <RequireBackoffice><DashboardPage/></RequireBackoffice>,
            },
            {
                path: "categories",
                element: <RequireBackoffice><CategoryPage/></RequireBackoffice>,
            },
            {
                path: "products",
                element: <RequireBackoffice><ProductListPage/></RequireBackoffice>,
            },
            {
                path: "products/create",
                element: <RequireBackoffice><CreateProductPage/></RequireBackoffice>,
            },
            {
                path: "products/edit/:id",
                element: <RequireBackoffice><EditProductPage/></RequireBackoffice>,
            },
            {
                path: "orders",
                element: <RequireBackoffice><OrderPage/></RequireBackoffice>,
            },
            {
                path: "banners",
                element: <RequireBackoffice><BannerPage/></RequireBackoffice>,
            },
            {
                path: "receipts",
                element: <RequireBackoffice><ReceiptListPage/></RequireBackoffice>,
            },
            {
                path: "receipts/create",
                element: <RequireBackoffice><ReceiptCreatePage/></RequireBackoffice>,
            },
            {
                path: "receipts/:id",
                element: <RequireBackoffice><ReceiptDetailPage/></RequireBackoffice>,
            },
            {
                path: "suppliers",
                element: <RequireBackoffice><SupplierListPage/></RequireBackoffice>,
            },
            {
                path: "promotions",
                element: <RequireBackoffice><PromotionListPage/></RequireBackoffice>,
            },
            {
                path: "promotions/create",
                element: <RequireBackoffice><PromotionCreatePage/></RequireBackoffice>,
            },
            {
                path: "promotions/:id/edit",
                element: <RequireBackoffice><PromotionEditPage/></RequireBackoffice>,
            },
            {
                path: "comments",
                element: <RequireBackoffice><CommentModerationPage/></RequireBackoffice>,
            }
        ]
    }
];

export default PrivateRoutes;