import React from "react";
import { Navigate } from "react-router-dom";
import UserLayout from "../app/layouts/UserLayout";

const HomePage = React.lazy(() => import("../pages/user/home/Home"));
const AboutPage = React.lazy(() => import("../pages/user/about/About"));
const LoginPage = React.lazy(() => import("../features/auth/pages/LoginPage"));
const RegisterPage = React.lazy(() => import("../features/auth/pages/RegisterPage"));
const StorePage = React.lazy(() => import("../pages/user/store/Store"));
const CartPage = React.lazy(() => import("../pages/user/cart/Cart"));
const CheckoutPage = React.lazy(() => import("../pages/user/checkout/Checkout"));
const FavoritesPage = React.lazy(() => import("../pages/user/favorites/Favorites"));
const OrdersPage = React.lazy(() => import("../pages/user/orders/Orders"));
const PromotionsPage = React.lazy(() => import("../pages/user/promotions/Promotions"));
const FAQPage = React.lazy(() => import("../pages/user/faq/FAQ"));
const CollectionsPage = React.lazy(() => import("../pages/user/collections/Collections"));
const PrivacyPolicyPage = React.lazy(() => import("../pages/user/legal/PrivacyPolicy"));
const TermsPage = React.lazy(() => import("../pages/user/legal/TermsOfService"));
const AccountProfilePage = React.lazy(() => import("../pages/user/account/AccountProfile"));
const WalletPage = React.lazy(() => import("../pages/user/wallet/WalletPage"));
const ForgotPasswordPage = React.lazy(() => import("../features/auth/pages/ForgotPasswordPage"));
const NotFoundPage = React.lazy(() => import("../pages/common/NotFound"));
const CategoryPage = React.lazy(() => import("../features/products/pages/CategoryProductsPage"));
const ProductDetailPage = React.lazy(() => import("../features/products/pages/ProductDetailPage"));

const PublicRoutes = [
    {
        path: "/",
        element: <UserLayout/>,
        children: [
            {
                index: true,
                element: <HomePage/>,
            },
            {
                path: "about",
                element: <AboutPage/>,
            },
            {
                path: "products",
                element: <StorePage/>,
            },
            {
                path: "products/:productId",
                element: <ProductDetailPage/>,
            },
            {
                path: "category/:categoryId",
                element: <CategoryPage/>,
            },
            {
                path: "cart",
                element: <CartPage/>,
            },
            {
                path: "checkout",
                element: <CheckoutPage/>,
            },
            {
                path: "favorites",
                element: <FavoritesPage/>,
            },
            {
                path: "orders",
                element: <OrdersPage/>,
            },
            {
                path: "wallet",
                element: <WalletPage/>,
            },
            {
                path: "promotions",
                element: <PromotionsPage/>,
            },
            {
                path: "faq",
                element: <FAQPage/>,
            },
            {
                path: "collections",
                element: <CollectionsPage/>,
            },
            {
                path: "privacy-policy",
                element: <PrivacyPolicyPage/>,
            },
            {
                path: "terms",
                element: <TermsPage/>,
            },
            {
                path: "account",
                element: <AccountProfilePage/>,
            }
        ]

    },
    {
        path: "/login",
        element: <LoginPage/>,
    },
    {
        path: "/register",
        element: <RegisterPage/>,
    },
    {
        path: "/forgot-password",
        element: <ForgotPasswordPage/>,
    },
    {
        path: "*",
        element: <NotFoundPage/>,
    }
];

export default PublicRoutes;