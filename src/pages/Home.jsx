import React from "react";
import Banner from "../components/home/Banner";
import FeaturedCategories from "../components/home/FeaturedCategories";
import Experiance from "../components/home/Experiance";
import NewArrivals from "../components/home/NewArrivals";
import BestSelling from "../components/home/BestSelling";
import Faq from "../components/home/Faq";


const Home = () => {
  return (
    <div className="bg-white overflow-hidden">
  
      <Banner />
      
      
      
      <BestSelling />



      <FeaturedCategories />
      
      
      
      <NewArrivals />
      
      
      
      <Experiance />


      <Faq />

    </div>
  );
};

export default Home;