import studyRabbitLogo from "../assets/study-rabbit-logo.webp";
import "./Navbar.css";

function Navbar({ currentPage, onNavigate }) {
    return (
        <header className="navbar">
            <div className="navbar-inner">

                <button
                    type="button"
                    className="navbar-brand"
                    onClick={() => onNavigate("login")}
                    aria-label="Go to main page"
                >
                    <img
                        src={studyRabbitLogo}
                        alt="Study Rabbit Logo"
                        className="navbar-logo"
                    />
                </button>

                <nav className="navbar-links" aria-label="Main navigation">

                    <button
                        type="button"
                        className={`navbar-link ${currentPage === "habits" ? "navbar-active" : ""}`}
                        onClick={() => onNavigate("habits")}
                        aria-current={currentPage === "habits" ? "page" : undefined}
                    >
                        My Habits
                    </button>

                    <button
                        type="button"
                        className={`navbar-link ${currentPage === "timer" ? "navbar-active" : ""}`}
                        onClick={() => onNavigate("timer")}
                        aria-current={currentPage === "timer" ? "page" : undefined}
                    >
                        Study Timer
                    </button>

                    <button
                        type="button"
                        className={`navbar-link ${currentPage === "tips" ? "navbar-active" : ""}`}
                        onClick={() => onNavigate("tips")}
                        aria-current={currentPage === "tips" ? "page" : undefined}
                    >
                        Study Tips
                    </button>

                </nav>

            </div>
        </header>
    );
}

export default Navbar;