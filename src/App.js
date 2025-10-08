import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/layOut";
import HeroSection from "./components/HeroSection";
import BestSelling from "./components/BestSelling";
import TrendingProducts from "./components/TrendingProducts";
import Shop from "./components/Shop";
import Signup from "./components/RegistartionForm";
import SignIn from "./components/LoginFrom";
import Cart from "./components/cart";
import Checkout from "./components/checkOut";
import AddProduct from "./pages/addProduct";
import Sidebar from "./pages/sideBar";
import ProductManager from "./pages/viewProducts";
import OrderDetails from "./pages/orderdetails";
import AdminLayout from "./pages/adminLayout";
import AdminOrderStats from "./pages/dashboardHome";
import PaymentSuccess from "./components/PaymentSucess";
import ImageSlider from "./components/ImageSlider";
import SearchResults from "./components/SearchResult";
import CategoryPage from "./components/CategoryPage";
import EmailConfigForm from "./pages/emails";
import MyProfile from "./components/MyProfile";
import MyOrders from "./components/MyOrders";
import CorporatePlantRentalForm from "./components/CorporateEnqiuryForm";
import CorporateRequests from "./pages/CorporateRequests";
import  EmailProviderForm  from "./pages/EmailProviderForm";
import GuestCheckout from "./components/Guestcheckout";
import GuestPaymentSuccess from "./components/GuestPaymentSuccess";
import ProductDetail from "./components/ProductDetail";
import CategoryProducts from "./components/CategoryProducts";
import Wishlist from "./components/Wishlist";
import BuyNowPage from "./components/BuyNowpage";

import AdminOrdersPage from "./pages/adminorderspages";

function App() {
  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <Layout>
              <ImageSlider/>
              <HeroSection />
              <BestSelling />
              <TrendingProducts />
              {/* <ProductDetail /> */}
              {/* <CelebsYouLove /> */}
            </Layout>
          }
        />
        
<Route path="/buynow" element={<BuyNowPage />} />
        <Route path="/register" element={<Signup />} />
        <Route path="/email" element={ <Layout><EmailConfigForm /></Layout>} />
        <Route path="/login" element={<SignIn />} />
        <Route path="/search" element={<Layout><SearchResults /></Layout>} />
        <Route path="/category/:category" element={<Layout><CategoryPage /></Layout>} />
        <Route path='/enquiryform' element={<Layout><CorporatePlantRentalForm/></Layout>}/>
        <Route path="/guest-checkout" element={<GuestCheckout/>}/>
        <Route path="/guest-success" element={<Layout><GuestPaymentSuccess/></Layout>}/>
        <Route path="/product/:id"element={<Layout><ProductDetail /></Layout>}/>

        <Route
          path="/plants"
          element={
            <Layout>
              <TrendingProducts />
            </Layout>
          }
        />
        <Route
          path="/Dailyneeds"
          element={
            <Layout>
              <CategoryProducts />
            </Layout>
          }
        />
        <Route
          path="/shop"
          element={
            <Layout>
              <Shop />
            </Layout>
          }
        />
        <Route
          path="/cart"
          element={
            <Layout>
              <Cart />
            </Layout>
          }
        />
         <Route
          path="/wishlist"
          element={
            <Layout>
              <Wishlist/>
            </Layout>
          }
        />
        <Route
          path="/checkout"
          element={
            <Layout>
              <Checkout />
            </Layout>
          }
        />
        <Route path="/profile" element={<Layout><MyProfile /></Layout>} />
        <Route path="/myorders" element={<Layout><MyOrders /></Layout>} />
        <Route path="/payment-success" element={<Layout><PaymentSuccess /></Layout>} />
        <Route path="/admin" element={<AdminOrderStats/>} />
        <Route path="/addproduct" element={<AddProduct />} />
        <Route path="/dash" element={<Sidebar />} />
        <Route path="/viewproduct" element={<ProductManager />} />
        <Route path="/orders" element={<OrderDetails />} />
        <Route path="/stats" element={<AdminOrderStats />} />
        <Route path="/corporate" element={<CorporateRequests/>}/>
        <Route path="/emailprovider" element={<EmailProviderForm/>}/>
<Route path="/adminupdate" element={<AdminOrdersPage/>}/>
      </Routes>
    </Router>
  );
}

export default App;
