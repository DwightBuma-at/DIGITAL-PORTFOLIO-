"use client";

import { useEffect, useRef } from "react";

export default function Home() {
  const currentImageIndex = useRef(0);
  const sliderRef = useRef(null);
  const autoDir = useRef(1); // 1 = forward (auto move left), -1 = backward
  const rafId = useRef(null);
  const pauseTimeoutRef = useRef(null);

  function openModal() {
    const modal = document.getElementById('contactModal');
    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('active'), 10);
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const modal = document.getElementById('contactModal');
    modal.classList.remove('active');
    setTimeout(() => {
      modal.style.display = 'none';
      document.body.style.overflow = 'auto';
    }, 300);
  }

  function handleFormSubmit(e) {
    e.preventDefault();

    const from = document.getElementById('senderEmail').value;
    const subject = document.getElementById('emailSubject').value;
    const message = document.getElementById('emailMessage').value;

    const gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1&to=dwightbumaat17@gmail.com&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent("From: " + from + "\n\n" + message);

    window.open(gmailUrl, '_blank');
    closeModal();
  }

  function moveCarousel(direction) {
    const images = document.querySelectorAll('#aboutCarousel img');
    if (images.length === 0) return;
    images[currentImageIndex.current].classList.remove('active');
    currentImageIndex.current = (currentImageIndex.current + direction + images.length) % images.length;
    images[currentImageIndex.current].classList.add('active');
  }

  function scrollProjects(direction) {
    const slider = sliderRef.current;
    if (!slider) return;
    const card = document.querySelector('.project-card');
    if (!card) return;

    const cardWidth = card.offsetWidth + 32;
    // pause autoplay shortly when user manually navigates
    pauseAuto();
    slider.scrollBy({
      left: direction * cardWidth,
      behavior: 'smooth',
    });
  }

  function pauseAuto() {
    autoDir.current = 0;
    clearTimeout(pauseTimeoutRef.current);
    pauseTimeoutRef.current = setTimeout(() => {
      autoDir.current = 1;
    }, 2500);
  }

  function toggleProjectView() {
    const grid = document.querySelector('.projects-grid');
    const wrapper = document.querySelector('.projects-slider-wrapper');
    const nav = document.querySelector('.projects-nav');
    const btn = document.getElementById('viewAllBtn');

    grid.classList.toggle('grid-active');
    wrapper.classList.toggle('grid-active');
    nav.classList.toggle('grid-hidden');

    if (grid.classList.contains('grid-active')) {
      btn.innerHTML = 'Show Slider <i class="fa-solid fa-layer-group" style="margin-left: 8px;"></i>';
      document.getElementById('projects').scrollIntoView({ behavior: 'smooth' });
    } else {
      btn.innerHTML = 'View All <i class="fa-solid fa-grid-2" style="margin-left: 8px;"></i>';
    }
  }

  useEffect(() => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a');

    const observerOptions = {
      root: null,
      rootMargin: '-40% 0px -60% 0px',
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + entry.target.id) {
              link.classList.add('active');
            }
          });
        }
      });
    }, observerOptions);

    sections.forEach(section => {
      observer.observe(section);
    });

    const slider = sliderRef.current;
    let isDown = false;
    let startX;
    let scrollLeft;

    const handleMouseDown = (e) => {
      isDown = true;
      slider.classList.add('drag-active');
      startX = e.pageX - slider.offsetLeft;
      scrollLeft = slider.scrollLeft;
    };

    const handleMouseLeave = () => {
      isDown = false;
      slider.classList.remove('drag-active');
    };

    const handleMouseUp = () => {
      isDown = false;
      slider.classList.remove('drag-active');
    };

    const handleMouseMove = (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - slider.offsetLeft;
      const walk = (x - startX) * 2;
      slider.scrollLeft = scrollLeft - walk;
    };

    slider.addEventListener('mousedown', handleMouseDown);
    slider.addEventListener('mouseleave', handleMouseLeave);
    slider.addEventListener('mouseup', handleMouseUp);
    slider.addEventListener('mousemove', handleMouseMove);

    const handleWindowClick = (event) => {
      const modal = document.getElementById('contactModal');
      if (event.target == modal) {
        closeModal();
      }
    };

    window.addEventListener('click', handleWindowClick);

    return () => {
      observer.disconnect();
      slider.removeEventListener('mousedown', handleMouseDown);
      slider.removeEventListener('mouseleave', handleMouseLeave);
      slider.removeEventListener('mouseup', handleMouseUp);
      slider.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleWindowClick);
    };
  }, []);

  // Autoplay for projects slider: continuous scroll, reverse while hovering arrows
  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider) return;

    const speed = 0.6; // pixels per frame

    function step() {
      if (!slider) {
        rafId.current = requestAnimationFrame(step);
        return;
      }

      // only auto when not dragging
      if (!slider.classList.contains('drag-active') && autoDir.current !== 0) {
        slider.scrollLeft += speed * autoDir.current;

        // wrap when reaching ends
        if (slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 1 && autoDir.current > 0) {
          slider.scrollLeft = 0;
        }

        if (slider.scrollLeft <= 0 && autoDir.current < 0) {
          slider.scrollLeft = Math.max(0, slider.scrollWidth - slider.clientWidth);
        }
      }

      rafId.current = requestAnimationFrame(step);
    }

    rafId.current = requestAnimationFrame(step);

    const prevBtn = document.querySelector('.projects-nav .nav-btn.prev');
    const nextBtn = document.querySelector('.projects-nav .nav-btn.next');

    function handleEnter() {
      // immediately jump back to the first (latest) project and pause autoplay
      if (slider) {
        try { slider.scrollTo({ left: 0, behavior: 'auto' }); } catch (e) { slider.scrollLeft = 0; }
      }
      autoDir.current = 0;
      clearTimeout(pauseTimeoutRef.current);
    }

    function handleLeave() {
      // resume forward autoplay after leaving
      autoDir.current = 1;
    }

    if (prevBtn) {
      prevBtn.addEventListener('mouseenter', handleEnter);
      prevBtn.addEventListener('mouseleave', handleLeave);
    }
    if (nextBtn) {
      nextBtn.addEventListener('mouseenter', handleEnter);
      nextBtn.addEventListener('mouseleave', handleLeave);
    }

    return () => {
      cancelAnimationFrame(rafId.current);
      if (prevBtn) {
        prevBtn.removeEventListener('mouseenter', handleEnter);
        prevBtn.removeEventListener('mouseleave', handleLeave);
      }
      if (nextBtn) {
        nextBtn.removeEventListener('mouseenter', handleEnter);
        nextBtn.removeEventListener('mouseleave', handleLeave);
      }
      clearTimeout(pauseTimeoutRef.current);
    };
  }, []);

  return (
    <>
      <section className="hero-section" id="home">

          
          <div className="navbar-wrapper">
            <nav className="navbar">
              <div className="nav-brand">
                DwightDev
              </div>

              <div className="nav-links">
                <a href="#home" className="active">Home</a>
                <a href="#about">About</a>
                <a href="#skills">Skills</a>
                <a href="#projects">Project</a>
                <a href="#contact">Contact</a>
              </div>

              <button onClick={openModal} className="btn" style={{cursor: "pointer", border: "none", background: "var(--primary)", color: "white"}}>
                Let's Talk
                <span className="arrow-circle">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </span>
              </button>
            </nav>
          </div>

          
          <div className="hero-content">

            
            <div className="hero-text">
              <h1>Dwight Anthony C. Buma-at</h1>
              <p>
                Full Stack Web Developer | Software Developer<br />
                <span className="location">
                  23 | Philippines
                  <img src="https://flagcdn.com/ph.svg" alt="Philippines Flag" className="ph-flag" />
                </span>
              </p>

              <a href="/assets/resume.pdf" download className="btn">
                Download Resume
                <span className="arrow-circle">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </span>
              </a>


            </div>

            
            <div className="hero-frame">
              <div className="hire-badge">
                <div className="status-dot"></div>
                Hire Me
              </div>
              <div className="frame-placeholder">
                <img src="/assets/Corporate Picture.png" alt="Corporate Picture" className="img-corporate" loading="eager" decoding="async" fetchPriority="high" />
                <img src="/assets/Graduation Picture.jpg" alt="Graduation Picture" className="img-graduation" loading="lazy" decoding="async" />
              </div>
            </div>

          </div>
        </section>

        
        <section className="about-section" id="about">
          <div className="about-content">
            <h2 className="section-title">About <span>Me</span></h2>
            <div className="about-grid">
              
              <div className="about-card landscape-card">
                <div className="card-img-wrapper carousel">
                  <div className="carousel-images" id="aboutCarousel">
                    <img src="/assets/about me pic.jpg" className="active" alt="Dwight" loading="lazy" decoding="async" />
                    <img src="/assets/about me pic 1.jpg" alt="Dwight" loading="lazy" decoding="async" />

                    <img src="/assets/about me pic 3.jpg" alt="Dwight" loading="lazy" decoding="async" />
                    <img src="/assets/about me pic 4.jpg" alt="Dwight" loading="lazy" decoding="async" />
                  </div>
                  <button className="carousel-btn prev" onClick={() => moveCarousel(-1)}>&#10094;</button>
                  <button className="carousel-btn next" onClick={() => moveCarousel(1)}>&#10095;</button>
                </div>
                <div className="card-content-wrapper">
                  <div className="card-header">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                      strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <h3>About Me :)</h3>
                  </div>
                  <div className="desc-text">
                    <p>Hi! I'm Dwight Anthony C. Buma-at, a Full Stack Developer from Davao City, Philippines. I love building things that matter.</p>
                    <p>I'm driven by seeing my work used by real people to solve real-world problems, help businesses grow, and generate income. When what I build genuinely benefits someone, that's when it truly counts.</p>
                    <p>I started with a love for frontend development and interactive interfaces. Through capstone projects and collaborations, I grew into backend development and eventually full stack. I enjoy handling everything from end to end and using AI as a tool for efficient work.</p>
                    <p>Outside of coding, I enjoy hitting the gym or hanging out with friends. I also take on freelance projects to keep honing my skills and bringing commitment to everything I build.</p>
                    <p>Always willing to learn. Always eager to grow. <strong>Never stop learning.</strong></p>

                    <div className="language-badges">
                      <span className="lang-badge">English</span>
                      <span className="lang-badge">Tagalog</span>
                      <span className="lang-badge">Cebuano</span>
                    </div>
                  </div>
                </div>
              </div>

              
              <div className="about-card full-width-card">
                <div className="card-header">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                    <path d="M6 12v5c3 3 9 3 12 0v-5" />
                  </svg>
                  <h3>Education</h3>
                </div>
                <div className="timeline grid-timeline">
                  <div className="timeline-item">
                    <div className="tl-title">Bachelor of Science in Information Technology</div>
                    <div className="tl-org">Ateneo de Davao University</div>
                    <div className="tl-date">2022 - 2026</div>
                    <div className="tl-desc">
                      <ul>
                        <li>Deans Lister</li>
                        <li>Gia Scholar</li>
                        <li>High QPI</li>
                        <li>Outstanding Capstone Project Award</li>
                      </ul>
                    </div>
                  </div>
                  <div className="timeline-item">
                    <div className="tl-title">Senior High School</div>
                    <div className="tl-org">Saint Mary's College of Tagum Inc.</div>
                    <div className="tl-date">2020 - 2022</div>
                    <div className="tl-desc">
                      <ul>
                        <li>With high honor</li>
                        <li>Awarded Best Researchers</li>
                        <li>Loyalty Award</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              
              <div className="about-card full-width-card">
                <div className="card-header">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    strokeLinejoin="round">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                  </svg>
                  <h3>Experience</h3>
                </div>
                <div className="timeline grid-timeline">
                  <div className="timeline-item">
                    <div className="tl-title">Software Developer - Intern</div>
                    <div className="tl-org">LAP I.T Solutions</div>
                    <div className="tl-date">Recent</div>
                    <div className="tl-desc">
                      <ul>
                        <li>Co-developed company's quotation system responsible for frontend UIUX interfaces.</li>
                        <li>Developed Davao Bus tracking system superadmin interface (web) using react.JS, Node.JS, Supabase.
                        </li>
                        <li>Full-stack developed and deployed DC Bus Tracking MVP version using Frontend: HTML, CSS Tailwind,
                          and Shadcn for components, Javascript. Backend: Django, Django Rest Framework, FastAPI, Redis,
                          Supabase, Django Channels, Django Daphne, Django Web-Sockets, Version control Github and deployed in
                          Railway "davaobus.info".</li>
                      </ul>
                    </div>
                  </div>

                  <div className="timeline-item">
                    <div className="tl-title">Software Engineer - Capstone Project</div>
                    <div className="tl-org">Ateneo de Davao University</div>
                    <div className="tl-date">Past</div>
                    <div className="tl-desc">
                      <ul>
                        <li>Developed and deployed a Complaint Management System allowing all barangays in Davao City to
                          handle complaints online, reducing paperwork, and deployed at dvobarangaycms.vip.</li>
                        <li>Built dedicated user interfaces for Residents, Admins, and SuperAdmins.</li>
                      </ul>
                    </div>
                  </div>

                  <div className="timeline-item">
                    <div className="tl-title">Full Stack Web Developer - SIA Project</div>
                    <div className="tl-org">Bare Bears Kadayawan</div>
                    <div className="tl-date">Past</div>
                    <div className="tl-desc">
                      <ul>
                        <li>Developed the Bare Bears Unified E-Commerce System for a Davao local craft and art shop.</li>
                        <li>Implemented core features including Ordering, Booking, POS, Inventory, and Purchasing with User,
                          Admin, and SuperAdmin roles.</li>
                      </ul>
                    </div>
                  </div>

                  <div className="timeline-item">
                    <div className="tl-title">Community Onboarding Specialist</div>
                    <div className="tl-org">Ateneo Circle of Computer Enthusiasts for Study and Success</div>
                    <div className="tl-date">6 months</div>
                    <div className="tl-desc">
                      <ul>
                        <li>Managed new member tickets as part of the Recruitment Team.</li>
                        <li>Facilitated a smooth onboarding process for new members joining the community Discord server.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        
        <section className="skills-section" id="skills">
          <div className="skills-content">
            <h2 className="section-title">My <span>Skills</span></h2>

            <div className="skills-grid">
              
              <div className="skill-category">
                <div className="skill-category-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    strokeLinejoin="round">
                    <polyline points="16 18 22 12 16 6" />
                    <polyline points="8 6 2 12 8 18" />
                  </svg>
                  Frontend Technologies
                </div>
                <div className="skill-items">
                  <div className="skill-item"><i className="devicon-html5-plain colored"></i> HTML5</div>
                  <div className="skill-item"><i className="devicon-css3-plain colored"></i> CSS3</div>
                  <div className="skill-item"><i className="devicon-javascript-plain colored"></i> JavaScript</div>
                  <div className="skill-item"><i className="devicon-react-original colored"></i> React.js</div>
                  <div className="skill-item"><i className="devicon-react-original colored"></i> React Native</div>
                  <div className="skill-item"><i className="devicon-bootstrap-plain colored"></i> Bootstrap</div>
                  <div className="skill-item"><i className="devicon-tailwindcss-original colored"></i> Tailwind CSS</div>
                  <div className="skill-item"><i className="devicon-materialui-plain colored"></i> Material UI</div>
                  <div className="skill-item"><i className="devicon-antdesign-plain colored"></i> Ant Design</div>
                  <div className="skill-item"><img src="https://ui.shadcn.com/favicon.ico" alt="shadcn" /> shadcn/ui</div>
                  <div className="skill-item"><i className="devicon-framermotion-original colored"></i> Framer Motion</div>
                </div>
              </div>

              
              <div className="skill-category">
                <div className="skill-category-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
                    <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
                    <line x1="6" y1="6" x2="6.01" y2="6" />
                    <line x1="6" y1="18" x2="6.01" y2="18" />
                  </svg>
                  Backend Technologies
                </div>
                <div className="skill-items">
                  <div className="skill-item"><i className="devicon-python-plain colored"></i> Python</div>
                  <div className="skill-item"><i className="devicon-django-plain colored"></i> Django</div>
                  <div className="skill-item"><i className="devicon-djangorest-plain colored"></i> Django REST</div>
                  <div className="skill-item"><i className="devicon-fastapi-plain colored"></i> FastAPI</div>
                  <div className="skill-item"><i className="devicon-nodejs-plain colored"></i> Node.js</div>
                  <div className="skill-item"><i className="devicon-express-original"></i> Express.js</div>
                  <div className="skill-item"><i className="devicon-nextjs-plain"></i> Next.js</div>
                  <div className="skill-item"><i className="devicon-prisma-original"></i> Prisma</div>
                  <div className="skill-item"><i className="devicon-django-plain colored"></i> Django Channels</div>
                  <div className="skill-item"><img src="https://cdn.simpleicons.org/django/092E20" alt="Daphne" /> Daphne</div>
                </div>
              </div>

              
              <div className="skill-category">
                <div className="skill-category-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    strokeLinejoin="round">
                    <ellipse cx="12" cy="5" rx="9" ry="3" />
                    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                  </svg>
                  Database & Cache
                </div>
                <div className="skill-items">
                  <div className="skill-item"><i className="devicon-postgresql-plain colored"></i> PostgreSQL</div>
                  <div className="skill-item"><i className="devicon-sqlite-plain colored"></i> SQLite</div>
                  <div className="skill-item"><i className="devicon-supabase-plain colored"></i> Supabase</div>
                  <div className="skill-item"><i className="devicon-redis-plain colored"></i> Redis</div>
                </div>
              </div>

              
              <div className="skill-category">
                <div className="skill-category-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
                  </svg>
                  Cloud & Deployment
                </div>
                <div className="skill-items">
                  <div className="skill-item"><i className="devicon-vercel-original"></i> Vercel</div>
                  <div className="skill-item"><img src="https://cdn.simpleicons.org/railway/ffffff" alt="Railway" /> Railway</div>
                  <div className="skill-item"><img src="https://cdn.simpleicons.org/render/46E3B7" alt="Render" /> Render</div>
                  <div className="skill-item"><i className="devicon-github-original"></i> GitHub Pages</div>
                  <div className="skill-item"><img src="https://cdn.simpleicons.org/namecheap/DE3723" alt="Namecheap" /> Namecheap
                  </div>
                </div>
              </div>

              
              <div className="skill-category">
                <div className="skill-category-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                  APIs & Services
                </div>
                <div className="skill-items">
                  <div className="skill-item"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      strokeWidth="2">
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg> REST APIs</div>
                  <div className="skill-item"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      strokeWidth="2">
                      <path d="M5 12h14" />
                      <path d="M12 5l7 7-7 7" />
                    </svg> WebSockets</div>
                  <div className="skill-item"><img src="https://cdn.simpleicons.org/twilio/F22F46" alt="Twilio" /> Twilio</div>
                  <div className="skill-item"><img src="https://cdn.simpleicons.org/sendgrid/1A82E2" alt="SendGrid" /> SendGrid
                  </div>
                </div>
              </div>

              
              <div className="skill-category">
                <div className="skill-category-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    strokeLinejoin="round">
                    <path
                      d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                  </svg>
                  Tools & Development
                </div>
                <div className="skill-items">
                  <div className="skill-item"><i className="devicon-git-plain colored"></i> Git</div>
                  <div className="skill-item"><i className="devicon-github-original"></i> GitHub</div>
                  <div className="skill-item"><i className="devicon-figma-plain colored"></i> Figma</div>

                  <div className="skill-item"><i className="devicon-vscode-plain colored"></i> VS Code</div>
                  <div className="skill-item"><i className="devicon-cursor-plain"></i> Cursor</div>
                </div>
              </div>

              
              <div className="skill-category">
                <div className="skill-category-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    strokeLinejoin="round">
                    <path
                      d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1.27A7 7 0 0 1 8 18.71V19a2 2 0 0 1-4 0v-1a1 1 0 0 1 1-1h1v-4a7 7 0 0 1 7-7h-1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z" />
                  </svg>
                  AI & Assistants
                </div>
                <div className="skill-items">
                  <div className="skill-item"><img src="https://cdn.simpleicons.org/openai/10A37F" alt="ChatGPT" /> ChatGPT</div>
                  <div className="skill-item"><img src="https://cdn.simpleicons.org/anthropic/ffffff" alt="Claude" /> Claude</div>
                  <div className="skill-item"><img src="https://cdn.simpleicons.org/google/4285F4" alt="Gemini" /> Gemini</div>
                  <div className="skill-item"><i className="devicon-cursor-plain"></i> Cursor</div>
                  <div className="skill-item"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      strokeWidth="2">
                      <path d="M12 2L2 7l10 5 10-5-10-5z" />
                      <path d="M2 17l10 5 10-5" />
                      <path d="M2 12l10 5 10-5" />
                    </svg> Antigravity</div>
                  <div className="skill-item"><img src="https://cdn.simpleicons.org/githubcopilot/ffffff" alt="GitHub Copilot" />
                    GitHub Copilot</div>
                </div>
              </div>

              
              <div className="skill-category full-width-skill">
                <div className="skill-category-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  Soft Skills
                </div>
                <div className="skill-items">
                  <div className="skill-item soft-skill">Problem Solving</div>
                  <div className="skill-item soft-skill">Ownership & Accountability</div>
                  <div className="skill-item soft-skill">Communication</div>
                  <div className="skill-item soft-skill">Adaptability</div>
                  <div className="skill-item soft-skill">Collaboration</div>
                  <div className="skill-item soft-skill">Initiative & Proactiveness</div>
                  <div className="skill-item soft-skill">Eagerness to Learn</div>
                  <div className="skill-item soft-skill">Reliability & Consistency</div>
                  <div className="skill-item soft-skill">Critical Thinking</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        
        <section className="projects-section" id="projects">
          <div className="projects-content">
            <div style={{display: "flex", justifyContent: "space-between", alignItems: "flex-end", width: "100%", flexWrap: "wrap", gap: "20px"}}>
              <div>
                <h2 className="section-title">My <span>Projects</span></h2>
                <p style={{color: "rgba(255,255,255,0.6)", fontSize: "18px", marginTop: "10px"}}>Projects I've built, focused on clean UX and problem solving.</p>
              </div>
              <button onClick={toggleProjectView} id="viewAllBtn" className="btn" style={{background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", padding: "12px 24px", cursor: "pointer"}}>
                View All
                <i className="fa-solid fa-grid-2" style={{marginLeft: "8px"}}></i>
              </button>
            </div>
          </div>

          <div className="projects-slider-wrapper" ref={sliderRef}>
            <div className="projects-grid">
              
              <div className="project-card" style={{background: "linear-gradient(135deg, #FF9A8B 0%, #FF6A88 55%, #FF99AC 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#E11D48"}}><i className="fa-solid fa-briefcase"></i></div>
                  <span className="project-header-name">Job Hunter</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/Job-Hunter/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Job Hunter (PWA)</h3><p>A Progressive Web App designed to streamline the job searching process.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">PWA</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#059669"}}><i className="fa-solid fa-map-location-dot"></i></div>
                  <span className="project-header-name">Barangay Info</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M3 21h18M3 7v1a3 3 0 006 0V7m0 1a3 3 0 006 0V7m0 1a3 3 0 006 0V7" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/Barangay-Information-Management-System-/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Barangay Info System</h3><p>Centralized management system for local community records and services.</p><div className="project-tags"><span className="project-tag">PHP Laravel</span><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#2563eb"}}><i className="fa-solid fa-hotel"></i></div>
                  <span className="project-header-name">Dormitory System</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/DMS/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Dormitory Management</h3><p>Streamlined booking and resident tracking for dormitory facilities.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">System</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #cfd9df 0%, #e2ebf0 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#475569"}}><i className="fa-solid fa-car"></i></div>
                  <span className="project-header-name">Gensan Cars</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M7 17a2 2 0 100 4 2 2 0 000-4zm10 0a2 2 0 100 4 2 2 0 000-4zM5 17h14m-14 0a2 2 0 01-2-2v-5l3-4h10l3 4v5a2 2 0 01-2 2" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/Gensan-Cars/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Gensan Cars (UI Demo)</h3><p>Modern user interface for an automotive inventory and sales platform.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">UI/UX</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #fdfcfb 0%, #e2d1c3 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#92400e"}}><i className="fa-solid fa-boxes-stacked"></i></div>
                  <span className="project-header-name">Hundredfolds</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg></div>
                <div className="project-links"><a href="https://valnihil67.github.io/HUNDREDFOLDS-INVENTORY-SYSTEM/index.html" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Hundredfolds Landing</h3><p>Professional inventory system landing page for enterprise management.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">Inventory</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #fff1eb 0%, #ace0f9 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#0369a1"}}><i className="fa-solid fa-users-gear"></i></div>
                  <span className="project-header-name">Sunstar HR</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg></div>
                <div className="project-links"><a href="https://drainjesus.github.io/SunStar-Employee-Management-Website/index.html" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Sunstar Employee Mgmt</h3><p>Comprehensive HR portal for employee tracking and portal services.</p><div className="project-tags"><span className="project-tag">Supabase</span><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#15803d"}}><i className="fa-solid fa-table-tennis-paddle-ball"></i></div>
                  <span className="project-header-name">Baseline Pickleball</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="12" cy="12" r="10" /><path d="M8 12h8m-4-4v8" /></svg></div>
                <div className="project-links"><a href="https://dwightbumaat17@gmail.com" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Baseline Pickle-Ball</h3><p>Interactive hub for pickleball open-play scheduling and community.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">Community</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #f6d365 0%, #fda085 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#ea580c"}}><i className="fa-solid fa-utensils"></i></div>
                  <span className="project-header-name">Panilap Eatery</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 2v20m10-10H2" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/PANILAP-SYSTEM-/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Panilap Eatery System</h3><p>Complete management platform for eatery sales and inventory.</p><div className="project-tags"><span className="project-tag">Supabase</span><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#2563eb"}}><i className="fa-solid fa-bus"></i></div>
                  <span className="project-header-name">Davao Bus MVP</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /></svg></div>
                <div className="project-links"><a href="https://github.com/DwightBuma-at/DAVAO-CITY-BUS-FINAL" target="_blank" className="project-link"><i className="fa-brands fa-github"></i></a></div>
                <div className="project-info"><h3>Davao Bus Tracking MVP</h3><p>Real-time transit tracking platform for Davao City (MVP version).</p><div className="project-tags"><span className="project-tag">React</span><span className="project-tag">Django</span><span className="project-tag">Supabase</span><span className="project-tag">Redis</span><span className="project-tag">WebSockets</span><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #232526 0%, #414345 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#000"}}><i className="fa-solid fa-lock"></i></div>
                  <span className="project-header-name">Confidential System</span>
                </div>
                <div className="project-thumbnail"><i className="fa-solid fa-shield-halved" style={{fontSize: "80px", color: "rgba(255,255,255,0.1)"}}></i></div>
                <div className="project-links"><span className="project-link" style={{opacity: "0.5", cursor: "not-allowed"}}><i className="fa-solid fa-ban"></i></span></div>
                <div className="project-info"><h3>Davao Bus System (Prod)</h3><p>Proprietary enterprise tracking system developed during internship. [NDA Signed]</p><div className="project-tags"><span className="project-tag">Node JS</span><span className="project-tag">React</span><span className="project-tag">Supabase</span><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #fccb90 0%, #d57eeb 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#9333ea"}}><i className="fa-solid fa-calculator"></i></div>
                  <span className="project-header-name">Meal Prep Cal</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M9 7h6m-6 4h6m-6 4h6M4 4h16v16H4V4z" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/DWIGHT-MEAL-PREP-CALCULATOR/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Meal Prep Calculator</h3><p>Nutrition and meal planning tool for fitness enthusiasts.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">Health</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #232526 0%, #414345 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#000"}}><i className="fa-solid fa-lock"></i></div>
                  <span className="project-header-name">Quotation System</span>
                </div>
                <div className="project-thumbnail"><i className="fa-solid fa-file-invoice-dollar" style={{fontSize: "80px", color: "rgba(255,255,255,0.1)"}}></i></div>
                <div className="project-links"><span className="project-link" style={{opacity: "0.5", cursor: "not-allowed"}}><i className="fa-solid fa-ban"></i></span></div>
                <div className="project-info"><h3>Internal Quotation Sys</h3><p>Enterprise quoting tool for LAP I.T Solutions. [NDA Signed]</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">Internal</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #FF9A8B 0%, #FF6A88 55%, #FF99AC 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#dc2626"}}><i className="fa-solid fa-burger"></i></div>
                  <span className="project-header-name">Smashed Burger</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M3 11c0-2.2 4-4 9-4s9 1.8 9 4m-18 4h18M3 15v2c0 2.2 4 4 9 4s9-1.8 9-4v-2" /></svg></div>
                <div className="project-links"><a href="https://github.com/DwightBuma-at/Smashed-Burger-Website" target="_blank" className="project-link"><i className="fa-brands fa-github"></i></a></div>
                <div className="project-info"><h3>Smashed Burger Web</h3><p>Vibrant e-commerce landing page for a burger establishment.</p><div className="project-tags"><span className="project-tag">PHP Laravel</span><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#7c3aed"}}><i className="fa-solid fa-spray-can-sparkles"></i></div>
                  <span className="project-header-name">Lacomus Perfume</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 22a7 7 0 007-7c0-2-1-3.9-3-5.5L12 2 8 9.5c-2 1.6-3 3.5-3 5.5a7 7 0 007 7z" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/Lacomus-Perfume-Website-/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Lacomus Perfume (Demo)</h3><p>Elegant storefront demo for a premium fragrance brand.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">Frontend</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #232526 0%, #414345 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#334155"}}><i className="fa-solid fa-dumbbell"></i></div>
                  <span className="project-header-name">Gym-Pro</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M18 10l-2.7-2.7L6 16.6l2.7 2.7L18 10zM7 9l2-2m6 10l2-2" /></svg></div>
                <div className="project-links"><a href="https://github.com/DwightBuma-at/Gym-Pro" target="_blank" className="project-link"><i className="fa-brands fa-github"></i></a></div>
                <div className="project-info"><h3>Gym-Pro Platform</h3><p>All-in-one management platform for fitness center operations.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">SaaS</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#ec4899"}}><i className="fa-solid fa-cake-candles"></i></div>
                  <span className="project-header-name">Meringued Cake</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 21a9 9 0 100-18 9 9 0 000 18zM12 8v4l3 3" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/Meringued-Cake-Shop/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Meringued Cake Shop</h3><p>Delightful e-commerce experience for a specialty bakery.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">Shop</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #130f40 0%, #000000 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#1e1b4b"}}><i className="fa-solid fa-money-bill-transfer"></i></div>
                  <span className="project-header-name">Finance to Frontdesk</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/Gym-Membership-Scanner-Ateneo-de-Davao-University/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Gym Payment System</h3><p>Seamless bridge between gym financial management and reception desks.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">Finance</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#0ea5e9"}}><i className="fa-solid fa-plane-departure"></i></div>
                  <span className="project-header-name">LAAG Travel</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg></div>
                <div className="project-links"><a href="https://github.com/DwightBuma-at/LAAG-A-Travel-Website" target="_blank" className="project-link"><i className="fa-brands fa-github"></i></a></div>
                <div className="project-info"><h3>LAAG Travel Website</h3><p>Adventure-focused travel platform for local tourism exploration.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">Travel</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#4338ca"}}><i className="fa-solid fa-qrcode"></i></div>
                  <span className="project-header-name">Gym Scanner</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M3 7V5a2 2 0 012-2h2m10 0h2a2 2 0 012 2v2m0 10v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/Gym-Membership-Scanner-Ateneo-de-Davao-University/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Gym Membership Scanner</h3><p>Fast and secure entry system for university gym facilities.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">Scanner</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#eab308"}}><i className="fa-solid fa-graduation-cap"></i></div>
                  <span className="project-header-name">SBTLC Website</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 14l9-5-9-5-9 5 9 5z" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/SBTLC-Website-/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Smart Brain Center</h3><p>Educational platform for tutoring and learning resource management.</p><div className="project-tags"><span className="project-tag">React</span><span className="project-tag">Django</span><span className="project-tag">Supabase</span><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #0ba360 0%, #3cba92 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#059669"}}><i className="fa-solid fa-school"></i></div>
                  <span className="project-header-name">ADDU Gym</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 2L2 7l10 5 10-5-10-5z" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/Addu-Gym-Management-System/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>School Gym Management</h3><p>Dedicated management system for Ateneo de Davao University gym.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">Education</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#be123c"}}><i className="fa-solid fa-heart-pulse"></i></div>
                  <span className="project-header-name">Elevation Gym</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/Elevation-Gym-Management-System/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Elevation Gym System</h3><p>Comprehensive management tool for membership and gym operations.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">Fitness</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #130f40 0%, #000000 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#1e293b"}}><i className="fa-solid fa-circle-exclamation"></i></div>
                  <span className="project-header-name">DVO Barangay CMS</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg></div>
                <div className="project-links"><a href="https://capstone-2complaint-management-system-production.up.railway.app/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Complaint Management</h3><p>Online complaint handling platform for Davao City barangays.</p><div className="project-tags"><span className="project-tag">React</span><span className="project-tag">Django</span><span className="project-tag">Supabase</span><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#db2777"}}><i className="fa-solid fa-shapes"></i></div>
                  <span className="project-header-name">Bare Bears SIA</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M4 6h16M4 12h16m-7 6h7" /></svg></div>
                <div className="project-links"><a href="https://github.com/DwightBuma-at/SIA-2_BAREBEARS-KADAYAWAN" target="_blank" className="project-link"><i className="fa-brands fa-github"></i></a></div>
                <div className="project-info"><h3>Unified System (SIA)</h3><p>Integrated management system for the Bare Bears Kadayawan brand.</p><div className="project-tags"><span className="project-tag">React</span><span className="project-tag">Django</span><span className="project-tag">Supabase</span><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#f97316"}}><i className="fa-solid fa-glass-water"></i></div>
                  <span className="project-header-name">Fresh Juice Co.</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M12 21a9 9 0 100-18 9 9 0 000 18z" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/Fresh-Juice-Co./" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Fresh Juice Co. Website</h3><p>Refreshing e-commerce landing page for a juice company.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">Web Design</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#2563eb"}}><i className="fa-solid fa-user-ninja"></i></div>
                  <span className="project-header-name">Portfolio v2</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/Digital-Portfolio-2-/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Digital Portfolio 2</h3><p>Second iteration of my professional developer showcase.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">Portfolio</span></div></div>
              </div>

              
              <div className="project-card" style={{background: "linear-gradient(135deg, #f5f5f7 0%, #d2d2d7 100%)"}}>
                <div className="project-header">
                  <div className="project-header-icon" style={{background: "#000"}}><i className="fa-solid fa-id-card"></i></div>
                  <span className="project-header-name">Portfolio v1</span>
                </div>
                <div className="project-thumbnail"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg></div>
                <div className="project-links"><a href="https://dwightbuma-at.github.io/Digital-Portfolio/" target="_blank" className="project-link"><i className="fa-solid fa-arrow-up-right-from-square"></i></a></div>
                <div className="project-info"><h3>Original Portfolio</h3><p>The very first iteration of my digital presence as a developer.</p><div className="project-tags"><span className="project-tag">JavaScript</span><span className="project-tag">Tailwind</span><span className="project-tag">Legacy</span></div></div>
              </div>
            </div>
          </div>

          
          <div className="projects-nav">
            <button className="nav-btn prev" onClick={() => scrollProjects(-1)}>
              <i className="fa-solid fa-chevron-left"></i>
            </button>
            <button className="nav-btn next" onClick={() => scrollProjects(1)}>
              <i className="fa-solid fa-chevron-right"></i>
            </button>
          </div>
        </section>

        
        <section className="contact-section" id="contact">
          <div className="contact-content">
            <h2 className="section-title">Get In <span>Touch</span></h2>

            <div className="contact-grid">
              
              <div className="contact-info">
                <p>I'm always open to new opportunities, collaborations, and freelance work. Whether you have a project in
                  mind or just want to say hi, feel free to reach out!</p>

                <div className="contact-details">
                  <a href="mailto:dwightbumaat17@gmail.com" className="contact-item">
                    <div className="contact-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                        strokeLinejoin="round">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                    </div>
                    dwightbumaat17@gmail.com
                  </a>

                  <a href="tel:+639958744151" className="contact-item">
                    <div className="contact-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                        strokeLinejoin="round">
                        <path
                          d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </div>
                    +63 995 874 4151
                  </a>

                  <div className="contact-item">
                    <div className="contact-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                        strokeLinejoin="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    </div>
                    Davao City, Philippines
                  </div>
                </div>

                <div className="social-links">
                  <a href="https://github.com/DwightBuma-at" target="_blank" className="social-link sl-github" title="GitHub">
                    <i className="fa-brands fa-github"></i>
                  </a>
                  <a href="https://www.linkedin.com/in/dwightbuma-at/" target="_blank" className="social-link sl-linkedin"
                    title="LinkedIn">
                    <i className="fa-brands fa-linkedin-in"></i>
                  </a>
                  <a href="https://www.facebook.com/dwightanthony.bumaat/" target="_blank" className="social-link sl-facebook"
                    title="Facebook">
                    <i className="fa-brands fa-facebook-f"></i>
                  </a>
                  <a href="https://www.instagram.com/_dw1ghtanthony/" target="_blank" className="social-link sl-instagram"
                    title="Instagram">
                    <i className="fa-brands fa-instagram"></i>
                  </a>
                  <a href="https://discord.com/users/dw1ght17" target="_blank" className="social-link sl-discord" title="Discord">
                    <i className="fa-brands fa-discord"></i>
                  </a>
                </div>
              </div>

              <div className="contact-image">
                <div className="hire-badge">
                  <div className="status-dot"></div>
                  Hire Me
                </div>
                <div className="contact-image-wrapper">
                  <img src="/assets/contact me.jpg" alt="Contact Me" loading="lazy" decoding="async" />
                </div>
              </div>
            </div>
          </div>
        </section>

        
        <footer className="footer">
          <p>&copy; 2025 DwightDev</p>
        </footer>

        
        <a href="https://github.com/DwightBuma-at" target="_blank" rel="noopener noreferrer" className="github-badge">
          <svg viewBox="0 0 24 24" fill="currentColor" stroke="none">
            <path
              d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.49.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0112 6.8c.85.004 1.71.115 2.51.337 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10.01 10.01 0 0022 12c0-5.52-4.48-10-10-10z" />
          </svg>
          Powered by DwightBuma-at
        </a>
        
        
        <div className="modal-overlay" id="contactModal">
          <div className="contact-modal">
            <button className="close-modal" onClick={closeModal}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
            </button>
            
            <div className="modal-header">
              <h2>Let's <span>Talk</span></h2>
              <p>Send me a message and I'll get back to you soon.</p>
            </div>

            <form className="modal-form" onSubmit={handleFormSubmit}>
              <div className="form-group">
                <label>Send to</label>
                <input type="text" value="dwightbumaat17@gmail.com" readOnly />
              </div>

              <div className="form-group">
                <label>Your Email</label>
                <input type="email" id="senderEmail" placeholder="your@email.com" required />
              </div>

              <div className="form-group">
                <label>Subject</label>
                <input type="text" id="emailSubject" placeholder="What's this about?" required />
              </div>

              <div className="form-group">
                <label>Message</label>
                <textarea id="emailMessage" rows="4" placeholder="Hi Dwight, I'd like to talk about..." required></textarea>
              </div>

              <button type="submit" className="btn modal-btn" style={{border: "none"}}>
                Send Message
                <span className="arrow-circle">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
                </span>
              </button>
            </form>
          </div>
        </div>
    </>
  );
}
