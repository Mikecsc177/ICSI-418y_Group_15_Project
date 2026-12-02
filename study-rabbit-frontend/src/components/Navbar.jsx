import studyRabbitLogo from "../assets/study-rabbit-logo.webp";
import "./Navbar.css";

function Navbar() {
    return (
        <header className="navbar">
            <div className="navbar-inner">

                <div className="navbar-brand">
                    <img
                        src={studyRabbitLogo}
                        alt="Study Rabbit Logo"
                        className="navbar-logo"
                    />
                </div>

                <nav className="navbar-links" aria-label="Main navigation">
                    <span className="navbar-link navbar-active" aria-current="page">
                        My Habits
                    </span>
                </nav>

            </div>
        </header>
    );
}

export default Navbar;