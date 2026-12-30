import logo from "../assets/ReStyle_Logo.png";
import crewneck from "../assets/crewneck.png";
import jeans1 from "../assets/images/jeans1.jpg";
import { useNavigate } from 'react-router-dom';
import '../Landing.css';

export default function Landing() {
  const navigate = useNavigate();

  const scrollToMission = () => {
  const missionSection = document.getElementById('mission-section');
    if (missionSection) {
      missionSection.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  return (
    <section className="landing-section">
      {/* Top logo */}
      <div className="logo-container">
        <img src={logo} alt="Logo" className="logo" />
      </div>

      {/* Slogan */}
      <h1 className="slogan">Every Thread Tells a New Story.</h1>

      {/* Animated Thread */}
      <svg className="thread-svg" viewBox="0 0 1400 400" preserveAspectRatio="none">
        <path 
          className="thread-path"
          d="M 0,200 Q 350,100 700,200 T 1400,200" 
          fill="none" 
          stroke="#FAA968" 
          strokeWidth="3"
        />
      </svg>

      {/* Buttons + Image Section */}
      <div className="content-section">
        <div className="button-container">
          <button onClick={() => navigate('/GetStarted')} className="get-started">
            Get Started
          </button>
          <button onClick={scrollToMission} className="learn-more">
            Learn More
          </button>
        </div>
        <div className="polaroid-container">
          <div className="polaroid polaroid-base">
            <img src={jeans1} alt="Preview Base" />
          </div>
          <div className="polaroid polaroid-top">
            <img src={crewneck} alt="Preview Top" />
          </div>
        </div>
      </div>

      {/* Mission Section */}
      <div id="mission-section" className="mission-section">
        <h2>Our Mission</h2>
        <hr className="mission-line" />
        <p>
          Every year, 92 million tons of textile waste end up in landfills. ReStyle fights fashion waste by helping you see the potential in every piece of fabric. Through AI-powered inspiration and community exchange, we're making sustainable fashion accessible to everyone.
        </p>
      </div>

      {/* Site Features Section */}
      <div className="features-section">
        <h2>Site Features</h2>
        <hr className="features-line" />
        <div className="features-container">
          <div className="feature-card">
            <h3>ReStyle</h3>
            <p>Have old clothing and want to repurpose it? Use our restyle tool to get inspired!</p>
          </div>
          <div className="feature-card">
            <h3>Swipe</h3>
            <p>See recommended clothes by swiping left or right on 10 options!</p>
          </div>
          <div className="feature-card">
            <h3>Explore</h3>
            <p>Swap or buy clothing by scrolling through all available listings!</p>
          </div>
        </div>
      </div>

      {/* Bottom Get Started Button */}
      <button onClick={() => navigate('/GetStarted')} className="bottom-get-started">
        Get Started
      </button>
    </section>
  );
}