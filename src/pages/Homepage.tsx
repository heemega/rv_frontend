import Analytic from "../components/home/Analytic";
import Dashboard from "../components/home/Dashboard";
import Footer from "../components/home/Footer";
import Header from "../components/home/Header";
import Interactive from "../components/home/Interactive";
import Intro from "../components/home/Intro";
import Partners from "../components/home/Partners";
import WhyMansa from "../components/home/WhyMansa";

function Homepage() {
  return (
    <>
      <Header />
      <Intro />
      <Partners />
      <WhyMansa />
      <Dashboard />
      <Interactive />
      <Analytic />
      <Footer />
    </>
  );
}

export default Homepage;
