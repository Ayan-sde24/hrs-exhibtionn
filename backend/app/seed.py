from sqlalchemy.orm import Session

from app.models import (
    GalleryCategory,
    HomepageSection,
    Project,
    ProjectChart,
    ProjectGroup,
    ProjectTeamMember,
    ProjectTopic,
    SchoolClass,
    SchoolTimeline,
    Simulation,
    Student,
    WebsiteSetting,
)


def _get_or_create_student(db: Session, name: str, class_label: str) -> Student:
    existing = db.query(Student).filter(Student.name == name).first()
    if existing:
        return existing
    s = Student(name=name, class_label=class_label)
    db.add(s)
    db.flush()
    return s


def seed_database(db: Session) -> None:
    """Idempotently seed all supplied exhibition data without overwriting admin edits."""
    _seed_settings(db)
    _seed_homepage_sections(db)
    _seed_timeline(db)
    _seed_gallery_categories(db)
    _seed_exhibition_data(db)
    from app.seed_virtual import seed_virtual_exhibition
    from app.seed_enhancement import seed_enhancement
    seed_virtual_exhibition(db)
    seed_enhancement(db)
    db.commit()


def _seed_settings(db: Session) -> None:
    defaults = [
        ("school_name", "Holy Rock School", "School Name", "identity"),
        ("school_location", "Burdwan, West Bengal, India", "Location", "identity"),
        ("school_established", "1982", "Year Established", "identity"),
        ("school_board", "ICSE / ISC (CISCE)", "Educational Board", "identity"),
        ("official_website", "https://holyrockschool.org/", "Official Website URL", "identity"),
        ("exhibition_title", "HOLY ROCK SCHOOL – DIGITAL SCIENCE & COMPUTER EXHIBITION 2026", "Exhibition Title", "exhibition"),
        ("exhibition_tagline", "Where Curiosity Meets Innovation.", "Primary Tagline", "exhibition"),
        ("exhibition_subtagline", "Explore Ideas. Experience Technology. Discover Tomorrow.", "Supporting Tagline", "exhibition"),
        ("exhibition_announcement", "Digital Science & Computer Exhibition 2026 — Interactive Showcase", "Hero Announcement", "exhibition"),
        ("exhibition_dates", "Dates to be announced via Admin Dashboard", "Exhibition Dates", "exhibition"),
        ("school_logo_url", "", "Official School Logo URL (upload via CMS)", "branding"),
        ("contact_address", "Holy Rock School, Burdwan, West Bengal, India (update full street address in Admin Settings)", "Street Address", "contact"),
        ("contact_phone", "", "Official Phone Number (set in Admin Settings)", "contact"),
        ("contact_email", "", "Official Email Address (set in Admin Settings)", "contact"),
        ("google_maps_embed_url", "", "Google Maps Embed URL (optional)", "contact"),
        ("social_facebook", "", "Facebook URL (optional)", "social"),
        ("social_instagram", "", "Instagram URL (optional)", "social"),
        ("social_youtube", "", "YouTube URL (optional)", "social"),
        ("footer_note", "Holy Rock School, Burdwan • Established 1982 • ICSE / ISC (CISCE)", "Footer Attribution", "general"),
        ("seo_description", "Digital Science & Computer Exhibition 2026 portal for Holy Rock School, Burdwan (Est. 1982, ICSE/ISC). Explore interactive student projects and simulations.", "SEO Meta Description", "seo"),
    ]
    for key, value, label, group_name in defaults:
        if not db.query(WebsiteSetting).filter(WebsiteSetting.key == key).first():
            db.add(WebsiteSetting(key=key, value=value, label=label, group_name=group_name))


def _seed_homepage_sections(db: Session) -> None:
    sections = [
        {
            "section_key": "hero",
            "title": "Building Bright Minds. Inspiring Future Innovators.",
            "subtitle": "At Holy Rock School, education goes beyond textbooks. We encourage students to explore, experiment, collaborate, and transform ideas into meaningful innovations.",
            "body": "Established in 1982 in Burdwan, West Bengal, Holy Rock School follows the ICSE / ISC (CISCE) educational framework. Welcome to our Digital Science & Computer Exhibition 2026.",
            "cta_primary_text": "Explore Our Exhibition",
            "cta_primary_link": "/exhibition",
            "cta_secondary_text": "Discover Our School",
            "cta_secondary_link": "/about",
            "items": [],
            "extra": {
                "badge": "Digital Science & Computer Exhibition 2026",
                "tagline": "Where Curiosity Meets Innovation.",
                "subtagline": "Explore Ideas. Experience Technology. Discover Tomorrow.",
            },
            "display_order": 1,
        },
        {
            "section_key": "welcome",
            "title": "Welcome to Holy Rock School",
            "subtitle": "A Legacy of Academic Foundation & Holistic Learning Since 1982",
            "body": "Holy Rock School, Burdwan, West Bengal, India, is an ICSE and ISC (CISCE) institution established in 1982. Our school blends strong academic foundations with practical, student-centred learning so that young learners grow with curiosity, clarity, and confidence. Institutional highlights and school photographs can be updated anytime from the Admin Dashboard.",
            "cta_primary_text": "Learn More About Us",
            "cta_primary_link": "/about",
            "cta_secondary_text": "",
            "cta_secondary_link": "",
            "items": [
                {"label": "Established", "value": "1982"},
                {"label": "Location", "value": "Burdwan, WB"},
                {"label": "Framework", "value": "ICSE / ISC"},
                {"label": "Focus", "value": "Holistic Growth"},
            ],
            "extra": {},
            "display_order": 2,
        },
        {
            "section_key": "why_choose",
            "title": "Why Choose Holy Rock School?",
            "subtitle": "Eight pillars guiding our approach to learning and student growth. Editable from the Admin CMS.",
            "body": "",
            "items": [
                {"title": "Academic Excellence", "description": "Strong academic foundations and conceptual understanding across disciplines.", "icon": "GraduationCap"},
                {"title": "Experienced Faculty", "description": "Dedicated teachers supporting students' intellectual development.", "icon": "Users"},
                {"title": "Technology-Driven Learning", "description": "Encouraging students to understand and apply technology responsibly.", "icon": "Cpu"},
                {"title": "Practical Education", "description": "Hands-on projects, experiments, demonstrations, and exploration.", "icon": "FlaskConical"},
                {"title": "Sports and Physical Development", "description": "Opportunities for physical fitness, discipline, and teamwork.", "icon": "Trophy"},
                {"title": "Cultural and Creative Development", "description": "Encouraging participation in cultural celebrations, competitions, and creative activities.", "icon": "Palette"},
                {"title": "Individual Attention", "description": "Supporting students through guidance and personalised attention.", "icon": "HeartHandshake"},
                {"title": "Leadership and Confidence", "description": "Developing communication, collaboration, and leadership skills.", "icon": "Compass"},
            ],
            "extra": {},
            "display_order": 3,
        },
        {
            "section_key": "curriculum",
            "title": "Our Curriculum",
            "subtitle": "Progressive educational stages following the ICSE and ISC (CISCE) framework. Administrators can update stages and verified subjects.",
            "body": "Specific subject combinations and electives are managed through the Admin Dashboard to ensure accuracy with current school offerings.",
            "items": [
                {"stage": "Pre-Primary Education", "description": "Building early curiosity, communication, social confidence, and foundational habits.", "highlights": ["Foundational Numeracy", "Language Readiness", "Creative Play"]},
                {"stage": "Primary Education", "description": "Developing core reading, writing, mathematical thinking, and environmental awareness.", "highlights": ["Core Languages", "Mathematics", "Practical Activities"]},
                {"stage": "Middle School", "description": "Strengthening conceptual clarity across sciences, humanities, and introductory computing.", "highlights": ["Science & Mathematics", "Computer Fundamentals", "Project-Based Learning"]},
                {"stage": "Secondary Education (ICSE)", "description": "Structured preparation under the ICSE (CISCE) curriculum with practical laboratory and project work.", "highlights": ["ICSE Curriculum", "Computer Applications", "Science & Mathematics"]},
                {"stage": "Higher Secondary (ISC)", "description": "Focused ISC (CISCE) preparation encouraging analytical rigor, programming, and independent inquiry.", "highlights": ["ISC Curriculum", "Computer Science", "Practical Exploration"]},
            ],
            "extra": {},
            "display_order": 4,
        },
        {
            "section_key": "cocurricular",
            "title": "Beyond Academics – Co-curricular Activities",
            "subtitle": "Balanced development through athletics, creativity, leadership, and annual exhibitions. Real school photos can be uploaded via Admin Gallery.",
            "body": "",
            "items": [
                {"title": "Sports and Athletics", "category": "Sports Activities", "description": "Encouraging physical fitness, sportsmanship, and resilience."},
                {"title": "Basketball, Badminton & Handball", "category": "Sports Activities", "description": "Team and individual court sports nurturing coordination and discipline."},
                {"title": "Cultural Programmes & Annual Function", "category": "Annual Function", "description": "Celebrating expression, stage confidence, and community spirit."},
                {"title": "Festivals and Celebrations", "category": "Festivals", "description": "Honouring shared traditions and cultural diversity."},
                {"title": "Science & Computer Exhibitions", "category": "Computer Exhibition", "description": "Student-built working models, charts, and interactive demonstrations."},
                {"title": "Art, Competitions & Leadership", "category": "Academic Activities", "description": "Creative expression, collaborative events, and environmental awareness."},
            ],
            "extra": {},
            "display_order": 5,
        },
        {
            "section_key": "legacy",
            "title": "Our Legacy",
            "subtitle": "Rooted in Burdwan since 1982, looking ahead to future-ready learning.",
            "body": "Only confirmed institutional information is presented here. School administrators can add verified milestones and photographs directly from the Admin Dashboard.",
            "items": [],
            "extra": {},
            "display_order": 6,
        },
        {
            "section_key": "exhibition_preview",
            "title": "Digital Science & Computer Exhibition 2026",
            "subtitle": "Every student group now has a dedicated interactive project page—accessible directly by link or QR code.",
            "body": "Explore interactive simulations spanning network topologies, client-server protocols, cloud storage, DNS resolution, Java control flow, Artificial Neural Networks, cybersecurity sorting gates, A* pathfinding, logic gates, and Object-Oriented Programming.",
            "cta_primary_text": "ENTER THE DIGITAL EXHIBITION",
            "cta_primary_link": "/exhibition",
            "cta_secondary_text": "",
            "cta_secondary_link": "",
            "items": [],
            "extra": {},
            "display_order": 7,
        },
        {
            "section_key": "final_cta",
            "title": "Every Great Innovation Begins With Curiosity.",
            "subtitle": "Discover the creativity, knowledge, and innovation of our young minds.",
            "body": "",
            "cta_primary_text": "Explore Student Projects",
            "cta_primary_link": "/exhibition",
            "cta_secondary_text": "Contact School",
            "cta_secondary_link": "/contact",
            "items": [],
            "extra": {},
            "display_order": 8,
        },
        {
            "section_key": "about_vision",
            "title": "Our Vision and Mission",
            "subtitle": "Guiding principles editable by school administrators.",
            "body": "Holy Rock School strives to cultivate academic development, character, creativity, scientific thinking, leadership, and social responsibility within a supportive learning environment.",
            "items": [
                {"title": "Academic Development", "description": "Fostering deep conceptual understanding and intellectual discipline."},
                {"title": "Character Development", "description": "Encouraging integrity, respect, empathy, and accountability."},
                {"title": "Creativity & Scientific Thinking", "description": "Promoting inquiry, observation, experimentation, and problem solving."},
                {"title": "Leadership & Social Responsibility", "description": "Preparing thoughtful citizens ready to contribute positively to society."},
            ],
            "extra": {},
            "display_order": 9,
        },
        {
            "section_key": "about_philosophy",
            "title": "Our Educational Philosophy",
            "subtitle": "Learning by doing, curiosity, conceptual understanding, and holistic education.",
            "body": "This digital exhibition reflects our belief that students retain knowledge best when they build, explain, visualise, and test concepts firsthand. Rather than limiting computer science and science education to printed pages, our projects turn foundational ideas into interactive experiences that visitors can explore together.",
            "items": [],
            "extra": {},
            "display_order": 10,
        },
    ]
    for s in sections:
        if not db.query(HomepageSection).filter(HomepageSection.section_key == s["section_key"]).first():
            db.add(HomepageSection(**s))


def _seed_timeline(db: Session) -> None:
    if db.query(SchoolTimeline).count() > 0:
        return
    items = [
        {
            "period_label": "1982",
            "title": "Institutional Foundation",
            "description": "Holy Rock School was established in Burdwan, West Bengal, India.",
            "is_confirmed_fact": True,
            "display_order": 1,
        },
        {
            "period_label": "Journey",
            "title": "Growth and Educational Development",
            "description": "Editable milestone: add verified dates, institutional chapters, and photographs through the Admin Dashboard.",
            "is_confirmed_fact": False,
            "display_order": 2,
        },
        {
            "period_label": "Framework",
            "title": "ICSE / ISC (CISCE) Education",
            "description": "Academic foundation structured under the ICSE and ISC (CISCE) curriculum alongside practical and co-curricular learning.",
            "is_confirmed_fact": True,
            "display_order": 3,
        },
        {
            "period_label": "2026",
            "title": "Digital Science & Computer Exhibition",
            "description": "Bringing student working models, explanatory charts, and interactive simulations online for parents, students, educators, and visitors.",
            "is_confirmed_fact": True,
            "display_order": 4,
        },
    ]
    for item in items:
        db.add(SchoolTimeline(**item))


def _seed_gallery_categories(db: Session) -> None:
    cats = [
        ("School Campus", "school-campus"),
        ("School Infrastructure", "school-infrastructure"),
        ("Classrooms", "classrooms"),
        ("Teachers and Faculty", "teachers-and-faculty"),
        ("Students", "students"),
        ("Sports Activities", "sports-activities"),
        ("Annual Function", "annual-function"),
        ("Cultural Celebrations", "cultural-celebrations"),
        ("Festivals", "festivals"),
        ("Science Exhibition", "science-exhibition"),
        ("Computer Exhibition", "computer-exhibition"),
        ("Academic Activities", "academic-activities"),
        ("Achievements", "achievements"),
    ]
    for idx, (name, slug) in enumerate(cats, start=1):
        if not db.query(GalleryCategory).filter(GalleryCategory.slug == slug).first():
            db.add(GalleryCategory(name=name, slug=slug, display_order=idx))


def _create_project_bundle(
    db: Session,
    *,
    group: ProjectGroup,
    data: dict,
    display_order: int,
) -> Project:
    existing = db.query(Project).filter(Project.slug == data["slug"]).first()
    if existing:
        return existing

    project = Project(
        group_id=group.id,
        slug=data["slug"],
        title=data["title"],
        subtitle=data.get("subtitle", ""),
        category=data.get("category", "Computer Science"),
        project_type=data.get("project_type", "Working Model & Charts"),
        summary=data.get("summary", ""),
        problem_statement=data.get("problem_statement", ""),
        importance=data.get("importance", ""),
        real_world_applications=data.get("real_world_applications", ""),
        working_principle=data.get("working_principle", ""),
        working_steps=data.get("working_steps", []),
        components_used=data.get("components_used", []),
        technologies_involved=data.get("technologies_involved", []),
        key_terminology=data.get("key_terminology", []),
        advantages=data.get("advantages", []),
        limitations=data.get("limitations", []),
        meta_details=data.get("meta_details", {}),
        allocation_note=data.get("allocation_note"),
        display_order=display_order,
        is_published=True,
        is_featured=data.get("is_featured", False),
    )
    db.add(project)
    db.flush()

    class_label = group.school_class.name
    for idx, student_name in enumerate(data.get("students", []), start=1):
        student = _get_or_create_student(db, student_name, class_label)
        db.add(
            ProjectTeamMember(
                project_id=project.id,
                student_id=student.id,
                role="Team Member",
                display_order=idx,
            )
        )

    for idx, topic in enumerate(data.get("topics", []), start=1):
        db.add(
            ProjectTopic(
                project_id=project.id,
                topic_type=topic.get("topic_type", "Core Topic"),
                title=topic["title"],
                description=topic.get("description", ""),
                key_points=topic.get("key_points", []),
                display_order=idx,
            )
        )

    for idx, chart in enumerate(data.get("charts", []), start=1):
        db.add(
            ProjectChart(
                project_id=project.id,
                chart_number=chart.get("chart_number"),
                title=chart["title"],
                description=chart.get("description", ""),
                subtopics=chart.get("subtopics", []),
                is_pending=chart.get("is_pending", False),
                display_order=idx,
            )
        )

    for idx, sim in enumerate(data.get("simulations", []), start=1):
        db.add(
            Simulation(
                project_id=project.id,
                component_key=sim["component_key"],
                title=sim["title"],
                description=sim.get("description", ""),
                config=sim.get("config", {}),
                display_order=idx,
                is_enabled=True,
            )
        )

    return project


def _seed_exhibition_data(db: Session) -> None:
    classes_spec = [
        {
            "name": "Class 8A",
            "slug": "class-8a",
            "short_label": "8A",
            "description": "Web protocols, networking hardware, cloud architecture, DNS & URL addressing, and Java programming fundamentals.",
            "theme_accent": "cyan",
            "display_order": 1,
        },
        {
            "name": "Class 8B",
            "slug": "class-8b",
            "short_label": "8B",
            "description": "Network topologies paired with area networks (PAN, LAN, CAN, WAN), transmission media, and foundational Java charts.",
            "theme_accent": "blue",
            "display_order": 2,
        },
        {
            "name": "Class 9A",
            "slug": "class-9a",
            "short_label": "9A",
            "description": "Artificial Neural Networks, OOP & JVM foundations, and an interactive cybersecurity phishing/spam/malware sorting simulator.",
            "theme_accent": "indigo",
            "display_order": 3,
        },
        {
            "name": "Class 9B",
            "slug": "class-9b",
            "short_label": "9B",
            "description": "Interactive A* Path Finding Algorithm working model alongside Java tokens, operators, Scanner input, and error types.",
            "theme_accent": "violet",
            "display_order": 4,
        },
        {
            "name": "Class XI Computer Science",
            "slug": "class-xi",
            "short_label": "XI CS",
            "description": "Senior secondary showcase featuring Digital Logic Gates, Cyber Security fundamentals, and Object-Oriented Programming concepts.",
            "theme_accent": "sky",
            "display_order": 5,
        },
    ]

    class_map = {}
    for c in classes_spec:
        obj = db.query(SchoolClass).filter(SchoolClass.slug == c["slug"]).first()
        if not obj:
            obj = SchoolClass(**c)
            db.add(obj)
            db.flush()
        class_map[c["slug"]] = obj

    def ensure_group(class_slug: str, code: str, name: str, description: str, order: int) -> ProjectGroup:
        sc = class_map[class_slug]
        g = db.query(ProjectGroup).filter(ProjectGroup.class_id == sc.id, ProjectGroup.code == code).first()
        if not g:
            g = ProjectGroup(class_id=sc.id, code=code, name=name, description=description, display_order=order)
            db.add(g)
            db.flush()
        return g

    # ---------------- CLASS 8A ----------------
    g_8a_1 = ensure_group("class-8a", "8A-1", "Group 8A-1", "Web & Transfer Protocols", 1)
    _create_project_bundle(
        db,
        group=g_8a_1,
        display_order=1,
        data={
            "slug": "8a-1",
            "title": "Web & Transfer Protocols",
            "subtitle": "Client-Server Request-Response Physical Model",
            "category": "Networking & Web",
            "project_type": "Working Model & Charts",
            "is_featured": True,
            "summary": "This project demonstrates how web browsers (clients) communicate with web servers over the internet using standardized request-response protocols such as HTTP, HTTPS, FTP, TCP/IP, and SMTP.",
            "problem_statement": "Everyday web browsing feels instantaneous, hiding the structured rules that keep requests, files, and emails organized and encrypted.",
            "importance": "Understanding protocols explains how devices agree on message formatting, reliable delivery, and encryption before exchanging information online.",
            "real_world_applications": "Every website visit, online form submission, file download, school web portal, and email sent relies on client-server transfer protocols.",
            "working_principle": "A client enters a request in a browser. Using TCP/IP to break data into reliable packets, the message travels to the server. Under HTTPS, an SSL/TLS handshake encrypts the channel first. The server processes the request and returns a status code (such as 200 OK) along with the requested page or file.",
            "working_steps": [
                {"step": "1. Client Request", "detail": "The user clicks a link or enters an address in a web browser or portal."},
                {"step": "2. Protocol Selection", "detail": "HTTP or HTTPS is selected for web pages, FTP for files, or SMTP for outgoing mail."},
                {"step": "3. Secure Handshake (HTTPS)", "detail": "SSL/TLS verifies the server's certificate and establishes encrypted communication."},
                {"step": "4. Server Processing", "detail": "The server locates the page or handles the request and prepares a structured response."},
                {"step": "5. Response Delivery", "detail": "Packets travel back via TCP/IP and the browser renders the final webpage."},
            ],
            "components_used": ["Physical Client & Server Nodes", "Status Indicator LEDs / Labels", "Protocol Packet Cards", "Explanatory Charts"],
            "technologies_involved": ["HTTP", "HTTPS", "SSL/TLS", "TCP/IP", "FTP", "SMTP"],
            "key_terminology": [
                {"term": "HTTP / HTTPS", "definition": "Hypertext Transfer Protocol (plain) and its encrypted version secured by SSL/TLS."},
                {"term": "SSL/TLS", "definition": "Cryptographic protocols protecting data privacy and integrity between client and server."},
                {"term": "FTP", "definition": "File Transfer Protocol used for transferring files between computers over a network."},
                {"term": "TCP/IP", "definition": "Core suite of communication rules splitting data into packets and routing them reliably."},
                {"term": "SMTP", "definition": "Simple Mail Transfer Protocol used to send outgoing electronic mail."},
            ],
            "advantages": ["Clear separation of client and server responsibilities", "HTTPS protects sensitive information from eavesdropping", "Interoperable standards work across all devices"],
            "limitations": ["Plain HTTP transmits data unencrypted", "Central servers can become bottlenecks under heavy traffic"],
            "charts": [
                {"chart_number": 1, "title": "Network Protocols: HTTP vs HTTPS and SSL/TLS", "description": "Compares unencrypted HTTP communication with TLS-encrypted HTTPS connections.", "subtopics": ["HTTP Plaintext Requests", "HTTPS Encrypted Tunnel", "SSL/TLS Handshake & Padlock"]},
                {"chart_number": 2, "title": "Web Browsers and Web Portals", "description": "Explains how browsers render web content and how portals aggregate multiple services under one gateway.", "subtopics": ["Role of a Web Browser", "Examples of Web Portals", "Client-side Rendering"]},
                {"chart_number": 3, "title": "File and Mail Protocols: FTP, TCP/IP, SMTP", "description": "Covers how files move reliably across networks and how outgoing emails are routed.", "subtopics": ["FTP File Transfers", "TCP/IP Packetization & Routing", "SMTP Outgoing Mail Flow"]},
            ],
            "simulations": [
                {"component_key": "ClientServerSimulator", "title": "Interactive Client-Server Request & Response", "description": "Switch between HTTP, HTTPS, FTP, and SMTP to watch packets travel, inspect TLS encryption, and see server responses.", "config": {"defaultProtocol": "HTTPS"}},
            ],
        },
    )

    g_8a_2 = ensure_group("class-8a", "8A-2", "Group 8A-2", "Connectivity & Network Hardware", 2)
    _create_project_bundle(
        db,
        group=g_8a_2,
        display_order=1,
        data={
            "slug": "8a-2",
            "title": "Connectivity & Network Hardware",
            "subtitle": "Modem and Router Integration Model",
            "category": "Networking Hardware",
            "project_type": "Working Model & Charts",
            "summary": "Showcases how modems (Internal, External, GPRS, USB) work together with ISPs, hubs, switches, routers, and gateways to connect homes and schools to the internet.",
            "problem_statement": "Computers speak in digital signals, yet internet signals travel across varied physical media and need smart traffic routing to reach the right device.",
            "importance": "Network hardware forms the physical backbone that converts signals, manages bandwidth, and directs data packets safely across networks.",
            "real_world_applications": "Home Wi-Fi setups, school computer labs, cellular hotspots, and enterprise networks connecting thousands of devices.",
            "working_principle": "An ISP delivers an internet connection to a modem, which modulates outgoing digital signals and demodulates incoming signals. The router then distributes access to local devices via a switch or wireless link, assigning local IP addresses and directing packets.",
            "working_steps": [
                {"step": "1. ISP Signal Arrival", "detail": "The Internet Service Provider supplies broadband or cellular connectivity."},
                {"step": "2. Modulation & Demodulation", "detail": "The modem translates between ISP transmission signals and local digital data."},
                {"step": "3. Routing Across Networks", "detail": "The router inspects destination addresses and forwards traffic between WAN and LAN."},
                {"step": "4. Local Switching", "detail": "A switch sends frames only to the intended device, unlike a hub which broadcasts to all ports."},
                {"step": "5. Bandwidth Sharing", "detail": "Connected devices share the available data transfer capacity measured in Mbps or Gbps."},
            ],
            "components_used": ["Internal Modem", "External Modem", "GPRS Modem", "USB Modem", "Router & Switch Layout"],
            "technologies_involved": ["ISP Links", "Modulation/Demodulation", "LAN Switching", "IP Routing", "Bandwidth Management"],
            "key_terminology": [
                {"term": "Modem", "definition": "MOdulator-DEModulator connecting a local network to an ISP."},
                {"term": "Hub vs Switch", "definition": "A hub broadcasts data to every device; a switch forwards it directly to the target MAC address."},
                {"term": "Router", "definition": "Connects different networks and chooses paths for IP packets."},
                {"term": "Gateway", "definition": "A network node that bridges two networks using different protocols."},
                {"term": "Bandwidth", "definition": "Maximum rate at which data can travel over a connection (e.g., Mbps)."},
            ],
            "advantages": ["Efficient local packet delivery via switches", "Flexible connectivity through multiple modem types", "Shared high-speed internet access across devices"],
            "limitations": ["Bandwidth degrades when shared across too many heavy downloads", "Hardware misconfiguration can block entire subnets"],
            "meta_details": {"modems_included": ["Internal Modem", "External Modem", "GPRS Modem", "USB Modem"]},
            "charts": [
                {"chart_number": 1, "title": "Types of Modems and ISP Functions", "description": "Explores Internal, External, GPRS, and USB modems alongside how an ISP delivers internet access.", "subtopics": ["Internal Modem", "External Modem", "GPRS Modem", "USB Modem", "Role of an ISP"]},
                {"chart_number": 2, "title": "Hub vs Switch vs Router vs Gateway", "description": "Side-by-side comparison of forwarding intelligence and network layer roles.", "subtopics": ["Hub (Broadcast)", "Switch (MAC-based)", "Router (IP-based)", "Gateway (Protocol Bridge)"]},
                {"chart_number": 3, "title": "Bandwidth and Data Transfer Rates", "description": "Explains bits per second, Mbps, Gbps, latency, and throughput.", "subtopics": ["Data Units (bps, Kbps, Mbps, Gbps)", "Download vs Upload Speed", "Factors Affecting Transfer Rate"]},
            ],
            "simulations": [
                {"component_key": "RouterNetworkSimulator", "title": "Interactive Modem, Router & Device Network", "description": "Select a modem type, toggle Hub vs Switch behaviour, adjust bandwidth, and send data from the ISP to local devices.", "config": {}},
            ],
        },
    )

    g_8a_3 = ensure_group("class-8a", "8A-3", "Group 8A-3", "Cloud Computing & Architecture", 3)
    _create_project_bundle(
        db,
        group=g_8a_3,
        display_order=1,
        data={
            "slug": "8a-3",
            "title": "Cloud Computing & Architecture",
            "subtitle": "Cloud Storage and Data Distribution Model",
            "category": "Cloud Computing",
            "project_type": "Working Model & Charts",
            "summary": "Demonstrates how files uploaded by users are split, distributed, redundantly stored across remote cloud servers, and retrieved on demand from any authorized device.",
            "problem_statement": "Local hard drives have limited capacity, risk hardware failure, and cannot easily be accessed from multiple locations or shared instantly.",
            "importance": "Cloud computing powers modern education, remote collaboration, backups, streaming, and software services with scalable on-demand resources.",
            "real_world_applications": "Cloud drives, online school assignments, video streaming, photo backups, and collaborative document editors.",
            "working_principle": "When a user uploads a file, the cloud gateway authenticates the request, divides data into chunks or replicas, stores them across multiple data-centre nodes for fault tolerance, and updates metadata so the file can be retrieved from anywhere.",
            "working_steps": [
                {"step": "1. Upload & Authentication", "detail": "The user selects a file and authenticates via the cloud interface."},
                {"step": "2. Chunking & Indexing", "detail": "The system prepares data blocks and records where each replica is placed."},
                {"step": "3. Distributed Storage", "detail": "Copies are stored on multiple servers so failure of one node does not lose data."},
                {"step": "4. On-Demand Retrieval", "detail": "Any authorized device requests the file, which is reassembled and streamed back."},
            ],
            "components_used": ["Client Device Nodes", "Cloud Gateway Concept", "Redundant Storage Pods", "Network Path Indicators"],
            "technologies_involved": ["Public / Private / Hybrid Cloud", "Object / File / Block Storage", "Data Replication", "Intranet vs Internet"],
            "key_terminology": [
                {"term": "Cloud Storage", "definition": "Remote data storage managed over the internet and accessible on demand."},
                {"term": "Redundancy", "definition": "Storing duplicate copies across servers so data survives hardware failure."},
                {"term": "Intranet vs Internet", "definition": "An intranet is a private internal network; the internet is the global public network."},
            ],
            "advantages": ["Access files anywhere with internet connectivity", "Automatic scaling and backup redundancy", "Easy team collaboration and sharing"],
            "limitations": ["Requires reliable internet access", "Depends on strong privacy and access controls"],
            "charts": [
                {"chart_number": 1, "title": "Cloud Computing Characteristics and Models", "description": "Core characteristics (on-demand, elasticity, resource pooling) and service/deployment models.", "subtopics": ["On-Demand Self Service", "Public, Private & Hybrid Models", "IaaS, PaaS, SaaS Overview"]},
                {"chart_number": 2, "title": "Types of Cloud Storage", "description": "Compares file, block, and object storage approaches used in cloud systems.", "subtopics": ["File Storage", "Block Storage", "Object Storage"]},
                {"chart_number": 3, "title": "Advanced Cloud Computing and Intranet vs Internet", "description": "Explains distributed computing advantages and contrasts private intranets with the global internet.", "subtopics": ["Redundancy & Sync", "Private Intranet", "Global Internet"]},
            ],
            "simulations": [
                {"component_key": "CloudComputingSimulator", "title": "Interactive Cloud Storage & Distribution", "description": "Upload sample files, distribute replicas across storage nodes, simulate a node outage, and retrieve your data intact.", "config": {}},
            ],
        },
    )

    g_8a_4 = ensure_group("class-8a", "8A-4", "Group 8A-4", "Web Architecture & Addressing", 4)
    _create_project_bundle(
        db,
        group=g_8a_4,
        display_order=1,
        data={
            "slug": "8a-4",
            "title": "Web Architecture & Addressing",
            "subtitle": "Web Server, Website and Web Page Structure Model",
            "category": "Web Architecture",
            "project_type": "Working Model & Charts",
            "summary": "Breaks down how human-friendly URLs are parsed, resolved to numeric IP addresses by the Domain Name System (DNS), and navigated through hypertext links between web pages and portals.",
            "problem_statement": "Computers locate servers using numeric IP addresses, which are hard for humans to remember, while websites contain many interconnected pages.",
            "importance": "DNS and structured URLs turn the global internet into a navigable library of interconnected documents and services.",
            "real_world_applications": "Visiting school portals like holyrockschool.org, searching encyclopaedias, and clicking hyperlinks across educational resources.",
            "working_principle": "When you enter a URL, the browser extracts the domain name and asks a DNS resolver for its IP address. Once resolved, the browser requests the specific path from the hosting web server, displays the web page, and allows clicking hyperlinks to navigate further.",
            "working_steps": [
                {"step": "1. Parse URL", "detail": "Separate scheme (https), domain (holyrockschool.org), and page path (/exhibition)."},
                {"step": "2. DNS Lookup", "detail": "Check cache, then query DNS servers (Root → TLD → Authoritative) for the IP address."},
                {"step": "3. Connect to Web Server", "detail": "Contact the resolved IP address to request the target web page."},
                {"step": "4. Render & Hyperlink Navigation", "detail": "Display the page and follow hypertext links to other pages inside the website or external portals."},
            ],
            "components_used": ["DNS Resolver Card Layers", "Web Server Hierarchy Model", "Hyperlink Flow Arrows", "Anatomy of a URL Board"],
            "technologies_involved": ["DNS", "URL Structure", "Hypertext / Hyperlinks", "Web Servers"],
            "key_terminology": [
                {"term": "URL", "definition": "Uniform Resource Locator — the complete web address specifying protocol, domain, and path."},
                {"term": "DNS", "definition": "Domain Name System — the internet's phonebook translating domain names into IP addresses."},
                {"term": "Hyperlink", "definition": "A clickable reference connecting one web page or resource to another."},
                {"term": "Website vs Web Page vs Portal", "definition": "A web page is a single document; a website is a collection of pages; a portal combines multiple services."},
            ],
            "advantages": ["Memorable domain names hide numeric IPs", "Hyperlinks make non-linear exploration effortless", "Structured paths keep large websites organized"],
            "limitations": ["DNS outages prevent reaching websites even when servers are online", "Broken hyperlinks lead to 404 Not Found errors"],
            "charts": [
                {"chart_number": 1, "title": "Anatomy of a URL and Domain Name System (DNS)", "description": "Visual breakdown of protocol, subdomain, domain, TLD, path, and DNS lookup flow.", "subtopics": ["URL Parts", "IP Addresses", "DNS Lookup Hierarchy"]},
                {"chart_number": 2, "title": "Hypertext and Hyperlinks Navigation", "description": "Explains internal links, external links, and anchor navigation.", "subtopics": ["Hypertext Concept", "Internal vs External Links", "Non-linear Navigation"]},
                {"chart_number": 3, "title": "Website vs Web Page vs Web Portal", "description": "Clearly differentiates individual pages, full websites, and multi-service portals.", "subtopics": ["Web Page", "Website", "Web Portal"]},
            ],
            "simulations": [
                {"component_key": "DNSResolutionSimulator", "title": "Interactive DNS Resolution & URL Explorer", "description": "Pick a domain or enter a sample URL to inspect its anatomy and step through recursive DNS resolution.", "config": {}},
            ],
        },
    )

    g_8a_5 = ensure_group("class-8a", "8A-5", "Group 8A-5", "Java Programming Fundamentals", 5)
    _create_project_bundle(
        db,
        group=g_8a_5,
        display_order=1,
        data={
            "slug": "8a-5",
            "title": "Java Programming Fundamentals",
            "subtitle": "Java Code Execution and Control Flow Model",
            "category": "Java Programming",
            "project_type": "Working Model & Charts",
            "is_featured": True,
            "summary": "Illustrates how Java programs accept user input via Scanner, evaluate conditions using if-else and else-if ladders, perform math operations, and handle syntax vs logical errors.",
            "problem_statement": "Beginners often struggle to picture how a computer evaluates conditions line by line and why code with zero syntax errors can still produce the wrong answer.",
            "importance": "Control flow and error awareness form the bedrock of programming, logical reasoning, and debugging skills in ICSE Computer Applications.",
            "real_world_applications": "Grading calculators, automated ticket pricing, eligibility checkers, and interactive software logic.",
            "working_principle": "Input values are captured with Scanner methods (nextInt, nextLong, nextFloat, nextDouble), passed into conditional expressions (if, else if, else), and routed along the matching execution branch while Math library functions perform numerical calculations.",
            "working_steps": [
                {"step": "1. Read Input", "detail": "Capture typed data using Scanner methods matched to the variable's data type."},
                {"step": "2. Evaluate Condition", "detail": "Test boolean expressions sequentially inside if / else-if statements."},
                {"step": "3. Follow Branch", "detail": "Execute only the first matching block (or the else fallback)."},
                {"step": "4. Check for Errors", "detail": "Distinguish syntax errors (caught by compiler) from logical errors (wrong formula/condition)."},
            ],
            "components_used": ["Decision Flow Board", "Branch Indicator Paths", "Scanner Input Examples", "Math Method Cards"],
            "technologies_involved": ["Java", "Scanner Class", "if-else / else-if", "java.lang.Math"],
            "key_terminology": [
                {"term": "Syntax Error", "definition": "Violation of Java grammar rules (e.g., missing semicolon) caught at compile time."},
                {"term": "Logical Error", "definition": "Program runs without crashing, but produces an incorrect result due to flawed logic."},
                {"term": "Tokens & Literals", "definition": "Smallest individual elements in code (keywords, identifiers, literals, operators, separators)."},
            ],
            "advantages": ["Readable structured decision making", "Built-in Math library simplifies standard calculations", "Clear separation of compile-time and logic checks"],
            "limitations": ["Logical errors require careful testing because compilers cannot detect intent"],
            "charts": [
                {"chart_number": 1, "title": "Java Tokens, Literals and Operators", "description": "Catalogues keywords, identifiers, literals, punctuators, and operators.", "subtopics": ["Keywords & Identifiers", "Integer, Floating, Char, String & Boolean Literals", "Arithmetic, Relational & Logical Operators"]},
                {"chart_number": 2, "title": "Input Handling with Scanner Class", "description": "Covers reading typed user input safely using java.util.Scanner.", "subtopics": ["nextInt()", "nextLong()", "nextFloat()", "nextDouble()"]},
                {"chart_number": 3, "title": "Java Math Library", "description": "Demonstrates commonly used static methods from java.lang.Math.", "subtopics": ["Math.max()", "Math.min()", "Math.pow()", "Math.sqrt()"]},
            ],
            "simulations": [
                {"component_key": "JavaControlFlowSimulator", "title": "Interactive Java Control Flow & Math Explorer", "description": "Adjust student marks, toggle a deliberate logical error, trace if-else-if execution line by line, and test Math library functions.", "config": {}},
            ],
        },
    )

    # ---------------- CLASS 8B ----------------
    g_8b_1 = ensure_group("class-8b", "8B-1", "Group 8B-1", "Bus Topology • PAN • Bluetooth • History of Java", 1)
    _create_project_bundle(
        db,
        group=g_8b_1,
        display_order=1,
        data={
            "slug": "8b-1",
            "title": "Bus Topology, PAN & History of Java",
            "subtitle": "Network Topology: Bus | Area: PAN | Media: Bluetooth (Wireless)",
            "category": "Network Topologies",
            "project_type": "Working Model & Java Chart",
            "summary": "Combines a Bus Topology working model illustrating single-backbone communication with a Personal Area Network (PAN) using Bluetooth wireless media, alongside an explanatory chart on the History of Java.",
            "problem_statement": "How can multiple nearby devices communicate economically along a shared channel, and how did Java evolve into a portable language?",
            "importance": "Bus topology teaches foundational shared-medium networking, while PAN/Bluetooth powers everyday personal devices.",
            "real_world_applications": "Wireless earbuds, smartwatches, keyboards paired over Bluetooth (PAN), and legacy coaxial Ethernet backbones (Bus).",
            "working_principle": "In Bus topology, every device connects to a single central backbone cable terminated at both ends to prevent signal reflection. Only one signal travels cleanly at a time; each node listens for frames addressed to it.",
            "working_steps": [
                {"step": "1. Transmit on Backbone", "detail": "Sender node places the data packet onto the shared bus line."},
                {"step": "2. Broadcast Travel", "detail": "Signal propagates in both directions along the backbone toward terminators."},
                {"step": "3. Address Matching", "detail": "Every device checks the destination address; only the intended node accepts it."},
                {"step": "4. Termination", "detail": "End terminators absorb remaining signals to avoid reflections/collisions."},
            ],
            "components_used": ["Shared Backbone Layout", "Terminator Endpoints", "Bluetooth PAN Illustration", "History of Java Timeline Chart"],
            "technologies_involved": ["Bus Topology", "PAN", "Bluetooth (Wireless)", "Java History"],
            "key_terminology": [
                {"term": "Bus Topology", "definition": "All nodes share a single central communication line (backbone)."},
                {"term": "PAN", "definition": "Personal Area Network covering a few metres around one person."},
                {"term": "Bluetooth", "definition": "Short-range wireless communication standard for connecting personal devices."},
            ],
            "advantages": ["Simple and low cabling cost", "Easy to connect a few devices along the backbone"],
            "limitations": ["A break in the main backbone brings down the entire network", "Heavy traffic causes packet collisions"],
            "meta_details": {"topology": "Bus Topology", "area_network": "PAN (Personal Area Network)", "transmission_media": "Bluetooth (Wireless)", "java_chart_topic": "History of Java"},
            "charts": [
                {"chart_number": 1, "title": "History of Java", "description": "Evolution of Java from James Gosling's Oak project at Sun Microsystems (1991/1995) to modern cross-platform Java.", "subtopics": ["Origins at Sun Microsystems", "Write Once, Run Anywhere (WORA)", "Key Milestones & Modern Use"]},
            ],
            "simulations": [
                {"component_key": "NetworkTopologySimulator", "title": "Interactive Bus Topology Simulator", "description": "Send data packets along the shared backbone, inspect terminator absorption, and simulate a backbone fault.", "config": {"topology": "bus", "areaNetwork": "PAN", "media": "Bluetooth (Wireless)"}},
            ],
        },
    )

    g_8b_2 = ensure_group("class-8b", "8B-2", "Group 8B-2", "Star Topology • LAN • Twisted Pair • Language Translators", 2)
    _create_project_bundle(
        db,
        group=g_8b_2,
        display_order=1,
        data={
            "slug": "8b-2",
            "title": "Star Topology, LAN & Language Translators",
            "subtitle": "Network Topology: Star | Area: LAN | Media: Twisted Pair Cable (Wired)",
            "category": "Network Topologies",
            "project_type": "Working Model & Java Chart",
            "is_featured": True,
            "summary": "Demonstrates a Star Topology powered by a central hub/switch using Twisted Pair cables inside a Local Area Network (LAN), paired with a chart comparing Compilers and Interpreters.",
            "problem_statement": "Networks need to stay running even when one workstation disconnects, and computers need translators to convert human-readable code into machine instructions.",
            "importance": "Star topology is the dominant layout in modern school computer labs and offices thanks to easy troubleshooting and fault isolation.",
            "real_world_applications": "School computer labs, office Ethernet LANs connected with twisted-pair Cat5e/Cat6 cables.",
            "working_principle": "Each device connects directly to a central switch or hub via its own twisted pair cable. Data travels from the sender to the central node, which relays it to the destination device. Isolating one broken cable does not disrupt the rest of the network.",
            "working_steps": [
                {"step": "1. Device to Central Node", "detail": "Sender transmits frames over its dedicated twisted pair link."},
                {"step": "2. Central Relay", "detail": "The central switch identifies the target device port."},
                {"step": "3. Targeted Delivery", "detail": "Packets travel only to the destination computer."},
                {"step": "4. Fault Isolation", "detail": "Disconnecting a single node leaves all other workstations communicating."},
            ],
            "components_used": ["Central Switch/Hub Model", "Twisted Pair Cable Sample", "Workstation Nodes", "Compiler vs Interpreter Chart"],
            "technologies_involved": ["Star Topology", "LAN", "Twisted Pair Cable", "Compilers & Interpreters"],
            "key_terminology": [
                {"term": "Star Topology", "definition": "All nodes connect individually to a central hub or switch."},
                {"term": "LAN", "definition": "Local Area Network connecting devices in a single building or room."},
                {"term": "Compiler vs Interpreter", "definition": "A compiler translates an entire program before running; an interpreter translates and executes line by line."},
            ],
            "advantages": ["Failure of one cable affects only one computer", "Simple to add, remove, and diagnose workstations"],
            "limitations": ["If the central switch/hub fails, the entire LAN stops", "Requires more cable than Bus topology"],
            "meta_details": {"topology": "Star Topology", "area_network": "LAN (Local Area Network)", "transmission_media": "Twisted Pair Cable (Wired)", "java_chart_topic": "Language Translators (Compiler and Interpreter)"},
            "charts": [
                {"chart_number": 1, "title": "Language Translators (Compiler and Interpreter)", "description": "Compares how compilers, interpreters, and Java's hybrid bytecode approach translate source code into machine execution.", "subtopics": ["Compiler (Whole-Program Translation)", "Interpreter (Line-by-Line)", "Java: Compiler + JVM Interpreter"]},
            ],
            "simulations": [
                {"component_key": "NetworkTopologySimulator", "title": "Interactive Star Topology Simulator", "description": "Route packets through the central switch, disconnect a single workstation to test fault isolation, or toggle the central hub.", "config": {"topology": "star", "areaNetwork": "LAN", "media": "Twisted Pair Cable (Wired)"}},
            ],
        },
    )

    g_8b_3 = ensure_group("class-8b", "8B-3", "Group 8B-3", "Ring Topology • CAN • Coaxial Cable • Data Types", 3)
    _create_project_bundle(
        db,
        group=g_8b_3,
        display_order=1,
        data={
            "slug": "8b-3",
            "title": "Ring Topology, CAN & Basic Data Types",
            "subtitle": "Network Topology: Ring | Area: CAN | Media: Coaxial Cable (Wired)",
            "category": "Network Topologies",
            "project_type": "Working Model & Java Chart",
            "summary": "Showcases unidirectional token-passing Ring Topology connected over coaxial cable inside a Campus Area Network (CAN), accompanied by Java's primitive data types size and range chart.",
            "problem_statement": "How can multiple buildings share ordered, collision-free turns on a closed loop, and how does Java allocate memory accurately for numbers, characters, and booleans?",
            "importance": "Ring topology illustrates orderly packet forwarding across neighbours, while Java primitive data types dictate memory efficiency and valid value ranges.",
            "real_world_applications": "Legacy token-ring loops, resilient campus backbone rings (CAN), and strongly typed software variables.",
            "working_principle": "Nodes are wired in a closed loop where each computer connects to exactly two neighbours. Packets hop sequentially from node to node around the ring until reaching the recipient and returning an acknowledgement.",
            "working_steps": [
                {"step": "1. Enter the Ring", "detail": "Sender node transmits the packet to its immediate neighbour."},
                {"step": "2. Hop-by-Hop Forwarding", "detail": "Intermediate nodes check the address and regenerate/forward the signal."},
                {"step": "3. Destination Delivery", "detail": "The target node copies the packet data upon matching its address."},
                {"step": "4. Break Impact", "detail": "In a single ring, a cut coaxial cable interrupts the loop."},
            ],
            "components_used": ["Closed-Loop Ring Nodes", "Coaxial Cable Sample", "CAN Campus Diagram", "Java Data Types Chart"],
            "technologies_involved": ["Ring Topology", "CAN", "Coaxial Cable", "Java Primitive Data Types"],
            "key_terminology": [
                {"term": "Ring Topology", "definition": "Each device connects to two neighbours forming a single continuous closed path."},
                {"term": "CAN", "definition": "Campus Area Network interconnecting LANs across nearby buildings."},
                {"term": "Primitive Data Types", "definition": "byte (1B), short (2B), int (4B), long (8B), float (4B), double (8B), char (2B), boolean."},
            ],
            "advantages": ["Orderly packet flow reduces collisions", "Consistent performance under steady traffic"],
            "limitations": ["A single break in an un-redundant ring disrupts the whole network", "Adding/removing nodes interrupts traffic briefly"],
            "meta_details": {"topology": "Ring Topology", "area_network": "CAN (Campus Area Network)", "transmission_media": "Coaxial Cable (Wired)", "java_chart_topic": "Basic Data Types with Size and Range Chart"},
            "charts": [
                {"chart_number": 1, "title": "Basic Data Types with Size and Range Chart", "description": "Details Java's 8 primitive data types alongside their byte/bit sizes and numeric ranges.", "subtopics": ["Integer Types: byte, short, int, long", "Floating Types: float, double", "Character (char) & Boolean (boolean)"]},
            ],
            "simulations": [
                {"component_key": "NetworkTopologySimulator", "title": "Interactive Ring Topology Simulator", "description": "Watch packets hop around the closed ring loop node by node and observe what happens when a link breaks.", "config": {"topology": "ring", "areaNetwork": "CAN", "media": "Coaxial Cable (Wired)"}},
            ],
        },
    )

    g_8b_4 = ensure_group("class-8b", "8B-4", "Group 8B-4", "Mesh Topology • WAN • Optical Fiber • ++a / a++", 4)
    _create_project_bundle(
        db,
        group=g_8b_4,
        display_order=1,
        data={
            "slug": "8b-4",
            "title": "Mesh Topology, WAN & Increment Operators",
            "subtitle": "Network Topology: Mesh | Area: WAN | Media: Optical Fiber Cable (Wired)",
            "category": "Network Topologies",
            "project_type": "Working Model & Java Chart",
            "summary": "Highlights high-reliability Mesh Topology over Optical Fiber cables spanning Wide Area Networks (WAN), paired with a Java chart on Pre-Increment (++a) and Post-Increment (a++) operators.",
            "problem_statement": "Critical wide-area communications cannot afford single points of failure, and students need precision when evaluating Java increment operators inside expressions.",
            "importance": "Full mesh redundancy keeps global backbones online even when cables fail, while optical fiber carries high-speed light pulses across vast distances.",
            "real_world_applications": "Global internet backbones, undersea fiber cables (WAN), emergency communication grids, and banking networks.",
            "working_principle": "In a full mesh of N nodes, every device links directly to every other device, creating N(N-1)/2 paths. When a primary fiber link fails, packets immediately reroute through an alternate path.",
            "working_steps": [
                {"step": "1. Direct Path Attempt", "detail": "Sender picks the shortest healthy link directly to the destination."},
                {"step": "2. Fault Detection", "detail": "If a fiber link is broken, the network identifies the interruption."},
                {"step": "3. Automatic Rerouting", "detail": "Traffic dynamically takes an alternate hop through another connected node."},
                {"step": "4. Reliable Delivery", "detail": "Data arrives safely with zero single-point-of-failure downtime."},
            ],
            "components_used": ["Interconnected Mesh Model", "Optical Fiber Concept", "WAN Backbone Visual", "++a vs a++ Java Chart"],
            "technologies_involved": ["Mesh Topology", "WAN", "Optical Fiber", "Java Unary Operators"],
            "key_terminology": [
                {"term": "Mesh Topology", "definition": "Multiple interconnected links provide redundant paths between nodes."},
                {"term": "WAN", "definition": "Wide Area Network spanning cities, countries, or continents."},
                {"term": "Optical Fiber", "definition": "Glass/plastic strands transmitting high-bandwidth data as pulses of light."},
                {"term": "++a vs a++", "definition": "Pre-increment (++a) increments first then uses the value; post-increment (a++) uses the current value then increments."},
            ],
            "advantages": ["Extremely fault tolerant with redundant paths", "Very high bandwidth and low signal loss over fiber"],
            "limitations": ["Expensive cabling and complex setup for full mesh", "Higher maintenance overhead"],
            "meta_details": {"topology": "Mesh Topology", "area_network": "WAN (Wide Area Network)", "transmission_media": "Optical Fiber Cable (Wired)", "java_chart_topic": "Pre-Increment and Post-Increment Operators (++a and a++)"},
            "charts": [
                {"chart_number": 1, "title": "Pre-Increment and Post-Increment Operators (++a and a++)", "description": "Step-by-step evaluation traces showing how ++a and a++ behave inside assignments and expressions.", "subtopics": ["Pre-Increment (++a): Change then Use", "Post-Increment (a++): Use then Change", "Worked Expression Traces"]},
            ],
            "simulations": [
                {"component_key": "NetworkTopologySimulator", "title": "Interactive Mesh Topology & Rerouting Simulator", "description": "Send light-pulse packets over a full mesh and disable a link to watch traffic reroute automatically!", "config": {"topology": "mesh", "areaNetwork": "WAN", "media": "Optical Fiber Cable (Wired)"}},
            ],
        },
    )

    # ---------------- CLASS 9A ----------------
    g_9a_1 = ensure_group("class-9a", "9A-1", "Group 9A1", "Network Defense & OOP Foundations", 1)
    _create_project_bundle(
        db,
        group=g_9a_1,
        display_order=1,
        data={
            "slug": "9a-1",
            "title": "Network Defense & OOP Foundations",
            "subtitle": "Artificial Neural Network (ANN) Working Model",
            "category": "AI & Java OOP",
            "project_type": "Working Model & Charts",
            "is_featured": True,
            "summary": "Explores how a simplified Artificial Neural Network (ANN) propagates weighted inputs through a hidden layer to generate predictions—paired with Java OOP pillars, JVM bytecode workflow, and objects/classes.",
            "problem_statement": "Rule-based programs cannot easily adapt to fuzzy patterns like anomaly scores; meanwhile, growing software systems require structured modular blueprints.",
            "importance": "ANNs underpin modern pattern recognition and network defense, while Object-Oriented Programming and the JVM power scalable cross-platform software.",
            "real_world_applications": "Network anomaly alerts, spam scoring, image recognition, enterprise Java backends, and mobile/desktop software.",
            "working_principle": "Each input neuron sends its numeric value multiplied by a connection weight into hidden-layer neurons. Hidden neurons sum weighted inputs plus a bias, apply a smooth activation function (sigmoid/ReLU), and forward outputs to the final decision neuron.",
            "working_steps": [
                {"step": "1. Input Layer", "detail": "Receive normalized numeric features (e.g., Suspicious Links, Urgency, Sender Trust)."},
                {"step": "2. Weighted Sum", "detail": "Multiply each input by its learned connection weight and add bias."},
                {"step": "3. Hidden Layer Activation", "detail": "Transform combined signals through an activation function to capture patterns."},
                {"step": "4. Output Decision", "detail": "Produce an interpretable output score between 0 and 1 indicating the prediction."},
            ],
            "components_used": ["Layered ANN Board", "Weighted Link Connectors", "OOP Pillar Charts", "JVM Workflow Diagram"],
            "technologies_involved": ["Artificial Neural Networks", "Java", "Bytecode & JVM", "OOP Principles"],
            "key_terminology": [
                {"term": "Neuron / Node", "definition": "Computes a weighted sum of inputs and applies an activation function."},
                {"term": "Weight", "definition": "Multiplier controlling how strongly one neuron influences another."},
                {"term": "Bytecode & JVM", "definition": "javac compiles Java code to .class bytecode executed by the Java Virtual Machine on any OS."},
                {"term": "Class & Object", "definition": "A class is a blueprint defining state (fields) and behaviour (methods); an object is an instance."},
            ],
            "advantages": ["Learns flexible combinations of signals", "OOP promotes code reuse, modularity, and clarity", "JVM provides cross-platform portability"],
            "limitations": ["Simplified educational ANN uses fixed weights rather than full large-scale training", "OOP introduces initial design planning"],
            "charts": [
                {"chart_number": 1, "title": "Principles of OOP", "description": "Covers the four pillars of Object-Oriented Programming and contrasts POP with OOP.", "subtopics": ["Abstraction", "Encapsulation", "Inheritance", "Polymorphism", "POP vs OOP"]},
                {"chart_number": 2, "title": "Introduction to Java, Bytecode and JVM Workflow", "description": "Traces .java source code through javac compilation into .class bytecode and JVM execution.", "subtopics": ["Source Code (.java)", "Java Compiler (javac)", "Platform-Independent Bytecode (.class)", "Java Virtual Machine (JVM)"]},
                {"chart_number": 3, "title": "Elementary Concepts of Objects and Classes", "description": "Illustrates how real-world entities map to blueprints, attributes (state), and methods (behaviour).", "subtopics": ["Class as Blueprint", "Object State (Attributes)", "Object Behaviour (Methods)"]},
            ],
            "simulations": [
                {"component_key": "ArtificialNeuralNetworkSimulator", "title": "Interactive Artificial Neural Network (ANN)", "description": "Adjust input values and inspect weighted connections as signals propagate through input, hidden, and output layers.", "config": {}},
                {"component_key": "JavaExecutionSimulator", "title": "Java Source → Bytecode → JVM Workflow", "description": "Step through how Java source code becomes platform-independent bytecode and executes on the JVM.", "config": {}},
            ],
        },
    )

    g_9a_2 = ensure_group("class-9a", "9A-2", "Group 9A2", "Cyber Attacks & Java Basics", 2)
    _create_project_bundle(
        db,
        group=g_9a_2,
        display_order=1,
        data={
            "slug": "9a-2",
            "title": "Cyber Attacks & Java Basics",
            "subtitle": "Phishing, Spam Filter and Malware Defense Simulator",
            "category": "Cyber Security",
            "project_type": "Working Model & Chart",
            "is_featured": True,
            "summary": "Inspired by a physical paper-flap sorting gate, this educational simulator classifies sample messages into Legitimate Mail, Spam, Phishing, Ransomware, or Trojans—paired with a chart on Java values, data types, type conversion, and ASCII/Unicode.",
            "problem_statement": "Users receive deceptive emails and attachments every day; recognizing warning signals before clicking is the first line of digital defense.",
            "importance": "Teaching students how filters flag suspicious traits encourages safe browsing habits and critical evaluation of digital messages.",
            "real_world_applications": "Email spam filters, browser phishing warnings, school cyber-safety awareness, and secure software input handling.",
            "working_principle": "Like a physical paper-flap sorting gate, every incoming message is inspected against transparent, educational rule checks (urgent threats, spoofed links, prize spam, ransom demands, disguised attachments) and routed safely into the matching bin. No real malware is implemented.",
            "working_steps": [
                {"step": "1. Receive Message", "detail": "An incoming educational sample message enters the sorting gate."},
                {"step": "2. Inspect Signals", "detail": "Rules check sender cues, urgency keywords, link patterns, and attachment claims."},
                {"step": "3. Route via Gate", "detail": "The virtual sorting flap guides the message to Legitimate, Spam, Phishing, Ransomware, or Trojan."},
                {"step": "4. Explain Decision", "detail": "The classifier highlights exactly which cues triggered the route so students learn why."},
            ],
            "components_used": ["Paper-Flap Sorting Gate Concept", "5 Classification Bins", "Educational Sample Cards", "Data Types & ASCII/Unicode Chart"],
            "technologies_involved": ["Rule-Based Classification", "Cyber Safety", "Java Type Conversion", "ASCII / Unicode"],
            "key_terminology": [
                {"term": "Phishing", "definition": "Fraudulent messages disguising as trusted sources to steal credentials."},
                {"term": "Spam", "definition": "Unsolicited bulk promotional or nuisance messages."},
                {"term": "Ransomware", "definition": "Malicious concept where attackers claim to lock files demanding payment."},
                {"term": "Trojan", "definition": "Deceptive software disguised as something legitimate and useful."},
                {"term": "ASCII / Unicode", "definition": "Standard numeric encodings representing text characters in memory."},
            ],
            "advantages": ["Safe educational demonstration without harmful code", "Transparent rules show why a message is flagged"],
            "limitations": ["Real-world filters combine multiple layers beyond simple keyword checks"],
            "charts": [
                {"chart_number": 1, "title": "Values, Data Types, Type Conversion and ASCII/Unicode", "description": "Explains primitive vs reference values, implicit/explicit casting, and character encoding systems.", "subtopics": ["Primitive & Non-Primitive Types", "Implicit vs Explicit Type Conversion", "ASCII (7-bit) vs Unicode (16-bit/UTF)"]},
            ],
            "simulations": [
                {"component_key": "CyberSecuritySimulator", "title": "Paper-Flap Sorting Gate: Message Classifier", "description": "Test built-in examples or type your own safe educational message to see the sorting gate route it safely.", "config": {"mode": "sorting-gate"}},
            ],
        },
    )

    # ---------------- CLASS 9B ----------------
    g_9b_1 = ensure_group("class-9b", "9B-1", "Group 9B", "A* Path Finding Algorithm & Java Topics", 1)
    _create_project_bundle(
        db,
        group=g_9b_1,
        display_order=1,
        data={
            "slug": "9b-1",
            "title": "A* Path Finding Algorithm",
            "subtitle": "Informed Shortest-Path Search Working Model",
            "category": "Algorithms & Java",
            "project_type": "Working Model & Charts",
            "is_featured": True,
            "summary": "An interactive grid-based demonstration of the A* Path Finding Algorithm showing G-cost, H-cost, and F-cost node selection, paired with Java tokens, operators, Scanner input, and error types.",
            "problem_statement": "Blindly exploring every square on a map wastes time; smart navigation needs a way to favour promising directions while still guaranteeing the shortest path around obstacles.",
            "importance": "A* combines actual travel distance (G) with a goal-directed estimate (H), powering maps, robotics, and video game AI.",
            "real_world_applications": "GPS route navigation, warehouse robots, game character movement, and emergency evacuation planning.",
            "working_principle": "Starting from the start node, A* maintains an Open Set of candidates. At every step it picks the node with the lowest F-cost = G-cost (exact distance from start) + H-cost (Manhattan heuristic distance to destination), expands its valid neighbours, and reconstructs the shortest path once the goal is reached.",
            "working_steps": [
                {"step": "1. Place Start, Goal & Obstacles", "detail": "Configure the grid with blocked walls and endpoints."},
                {"step": "2. Score Neighbours (G, H, F)", "detail": "G = steps from start, H = estimated distance to goal, F = G + H."},
                {"step": "3. Pick Lowest F-Cost", "detail": "Pop the best candidate from the Open Set and move it to the Closed Set."},
                {"step": "4. Backtrack Shortest Path", "detail": "When the destination is reached, follow parent pointers back to draw the optimal route."},
            ],
            "components_used": ["Interactive Grid Board", "Start/Goal/Obstacle Markers", "Cost Display (G, H, F)", "Java Operators & Errors Charts"],
            "technologies_involved": ["A* Search", "Manhattan Heuristic", "Java Operators", "Scanner Input"],
            "key_terminology": [
                {"term": "G-Cost", "definition": "Exact cost (number of steps) travelled from the start node to the current node."},
                {"term": "H-Cost (Heuristic)", "definition": "Estimated distance from the current node to the goal (Manhattan distance)."},
                {"term": "F-Cost", "definition": "Total priority score F = G + H; A* always expands the lowest F-cost node first."},
                {"term": "Syntax / Runtime / Logical Errors", "definition": "Compile-time grammar mistakes, crashes during execution, and wrong logic producing bad output."},
            ],
            "advantages": ["Finds the shortest path when the heuristic never overestimates", "Explores far fewer nodes than blind breadth-first search"],
            "limitations": ["Memory usage grows on very large maps", "Heuristic choice directly affects speed"],
            "allocation_note": "Note: The supplied Class 9B allocation lists explanatory topics starting at item 2. Chart #1 was not supplied and is preserved as pending so administrators can add the verified topic without inventing or copying another class's chart.",
            "charts": [
                {"chart_number": 1, "title": "Chart 1 — Pending Allocation (Editable via Admin CMS)", "description": "This slot is intentionally left blank because the supplied Class 9B allocation began with topic 2. Update through Admin Dashboard when confirmed.", "subtopics": ["Awaiting verified chart allocation from faculty"], "is_pending": True},
                {"chart_number": 2, "title": "Java Tokens and Operators", "description": "Covers increment/decrement, conditional ternary operator, and operator precedence.", "subtopics": ["Increment and Decrement (++ / --)", "Conditional Operator (?:)", "Operator Precedence"]},
                {"chart_number": 3, "title": "Input Using Scanner Class and Types of Errors", "description": "Explains user input via Scanner alongside the three primary categories of program errors.", "subtopics": ["Syntax Errors", "Runtime Errors", "Logical Errors"]},
            ],
            "simulations": [
                {"component_key": "AStarPathfindingSimulator", "title": "Interactive A* Path Finding Grid", "description": "Draw obstacles, move the Start and Destination points, toggle live G/H/F cost inspection, and watch A* find the shortest path!", "config": {}},
            ],
        },
    )

    # ---------------- CLASS XI COMPUTER SCIENCE ----------------
    g_xi_1 = ensure_group("class-xi", "XI-1", "Group XI-1", "Logic Gates (Chart / Model)", 1)
    _create_project_bundle(
        db,
        group=g_xi_1,
        display_order=1,
        data={
            "slug": "xi-logic-gates",
            "title": "Logic Gates",
            "subtitle": "Interactive Digital Logic Simulator & Truth Tables",
            "category": "Digital Electronics",
            "project_type": "Chart / Model",
            "is_featured": True,
            "students": ["Diganta", "Rajanya", "Eshaan", "Aritra Biswas", "Rudranil", "Subhodeep"],
            "summary": "Explores the fundamental building blocks of digital circuits—AND, OR, NOT, NAND, NOR, XOR, and XNOR—with an interactive simulator displaying live circuit states, Boolean expressions, and complete truth tables.",
            "problem_statement": "Computers process text, images, and code using only binary 0s and 1s. How can simple switches make complex logical decisions?",
            "importance": "Logic gates combine inside microprocessors, memory units, and arithmetic logic units (ALUs) to perform every digital computation.",
            "real_world_applications": "CPUs, alarm systems, adders, memory latches, parity checkers, and embedded microcontrollers.",
            "working_principle": "Each logic gate implements a fixed Boolean rule mapping binary inputs (0 = LOW, 1 = HIGH) to a single binary output. NAND and NOR are universal gates capable of constructing any other gate.",
            "working_steps": [
                {"step": "1. Set Binary Inputs", "detail": "Toggle inputs A and B between 0 (LOW) and 1 (HIGH)."},
                {"step": "2. Select Logic Gate", "detail": "Choose from AND, OR, NOT, NAND, NOR, XOR, or XNOR."},
                {"step": "3. Evaluate Boolean Rule", "detail": "Observe the standard gate symbol, expression, and real-time output wire state."},
                {"step": "4. Verify Truth Table", "detail": "Match the highlighted active row against every possible input combination."},
            ],
            "components_used": ["Logic Gate Symbol Charts", "Truth Table Boards", "Interactive Input/Output Model"],
            "technologies_involved": ["Boolean Algebra", "Binary Logic (0/1)", "Universal Gates (NAND/NOR)"],
            "key_terminology": [
                {"term": "Truth Table", "definition": "Complete table listing every input combination and resulting output."},
                {"term": "Universal Gates", "definition": "NAND and NOR can build any other Boolean logic function."},
                {"term": "XOR (Exclusive OR)", "definition": "Outputs 1 only when inputs differ from each other."},
            ],
            "advantages": ["Deterministic, noise-resilient binary logic", "Composable into arbitrarily complex computing units"],
            "limitations": ["Single gates are simple; real systems require millions to billions working together"],
            "charts": [
                {"chart_number": 1, "title": "All 7 Fundamental Logic Gates & Truth Tables", "description": "Standard IEEE/ANSI symbols, Boolean expressions, and truth tables for AND, OR, NOT, NAND, NOR, XOR, and XNOR.", "subtopics": ["Basic Gates: AND, OR, NOT", "Universal Gates: NAND, NOR", "Derived Gates: XOR, XNOR"]},
            ],
            "simulations": [
                {"component_key": "LogicGateSimulator", "title": "Interactive 7-Gate Logic Simulator", "description": "Toggle inputs A and B, switch across all 7 gates, and see the live highlighted truth table and Boolean formula.", "config": {}},
            ],
        },
    )

    g_xi_2 = ensure_group("class-xi", "XI-2", "Group XI-2", "Cyber Security (Chart)", 2)
    _create_project_bundle(
        db,
        group=g_xi_2,
        display_order=2,
        data={
            "slug": "xi-cyber-security",
            "title": "Cyber Security",
            "subtitle": "Threats, Password Hygiene & Digital Safety",
            "category": "Cyber Security",
            "project_type": "Chart",
            "students": ["Agniv", "Abdul", "Misba", "Prithish", "Risabh"],
            "summary": "Covers cybersecurity fundamentals, common cyber threats, malware, phishing, password security, and practical preventive measures—paired with an interactive educational quiz/classifier.",
            "problem_statement": "As learning, communication, and banking move online, people face growing risks from phishing, weak passwords, and malicious software.",
            "importance": "Awareness and sound digital hygiene prevent most common security incidents before damage occurs.",
            "real_world_applications": "Protecting student accounts, two-factor authentication, recognizing spoofed emails, and safe browsing habits.",
            "working_principle": "Layered defense combines strong authentication (long unique passphrases + MFA), skeptical verification of links/attachments, regular updates, and backups.",
            "working_steps": [
                {"step": "1. Identify Threats", "detail": "Recognize malware, phishing, weak passwords, and social engineering."},
                {"step": "2. Evaluate Risk Signals", "detail": "Check URLs, sender addresses, urgency tactics, and unexpected attachments."},
                {"step": "3. Apply Preventive Habits", "detail": "Use strong passwords, MFA, updates, and verified downloads."},
            ],
            "components_used": ["Cyber Threats Chart", "Password Strength Guide", "Preventive Measures Board"],
            "technologies_involved": ["Authentication", "Password Strength Evaluation", "Phishing Awareness"],
            "key_terminology": [
                {"term": "Malware", "definition": "Software designed to harm, disrupt, or gain unauthorized access to devices."},
                {"term": "Phishing", "definition": "Deceptive messages impersonating trusted organizations to steal sensitive data."},
                {"term": "MFA / 2FA", "definition": "Multi-Factor Authentication requiring a second verification factor beyond a password."},
            ],
            "advantages": ["Empowers students and parents to spot threats early", "Reduces risk of account compromise"],
            "limitations": ["Security requires ongoing vigilance as attack techniques evolve"],
            "topics": [
                {"topic_type": "Fundamentals", "title": "Cybersecurity Fundamentals & Common Threats", "description": "Understanding confidentiality, integrity, availability, malware types, and phishing."},
                {"topic_type": "Defense", "title": "Password Security & Preventive Measures", "description": "Building strong unique passwords, enabling 2FA, keeping devices updated, and safe browsing."},
            ],
            "charts": [
                {"chart_number": 1, "title": "Cyber Security Essentials Chart", "description": "Overview of malware, phishing, password security, and everyday preventive practices.", "subtopics": ["Cybersecurity Fundamentals", "Malware & Phishing", "Password Security", "Preventive Measures"]},
            ],
            "simulations": [
                {"component_key": "CyberSecuritySimulator", "title": "Interactive Cyber Security & Password Lab", "description": "Classify safe vs suspicious messages and test how password length and variety strengthen security locally in your browser.", "config": {"mode": "awareness"}},
            ],
        },
    )

    g_xi_3 = ensure_group("class-xi", "XI-3", "Group XI-3", "Concepts of Object-Oriented Programming (Chart)", 3)
    _create_project_bundle(
        db,
        group=g_xi_3,
        display_order=3,
        data={
            "slug": "xi-oop-concepts",
            "title": "Concepts of Object-Oriented Programming",
            "subtitle": "The Four Pillars of OOP with Interactive Java Examples",
            "category": "Object-Oriented Programming",
            "project_type": "Chart",
            "students": ["Prithish", "Sanidhya", "Samia", "Anushka", "Nancy", "Aritra Behra"],
            "summary": "Breaks down the four pillars of Object-Oriented Programming—Abstraction, Encapsulation, Inheritance, and Polymorphism—using clear analogies and interactive Java examples.",
            "problem_statement": "Large programs become difficult to read, maintain, and extend when code and data sit loosely inside giant procedural blocks.",
            "importance": "OOP models real-world entities as modular objects, enabling cleaner code reuse, safer data protection, and easier teamwork.",
            "real_world_applications": "Java software, game engines, desktop/mobile apps, banking systems, and large-scale web services.",
            "working_principle": "Abstraction hides internal complexity behind clean interfaces; Encapsulation bundles data with controlled getters/setters; Inheritance lets subclasses reuse parent behaviour; Polymorphism lets one method call trigger different behaviours depending on the object.",
            "working_steps": [
                {"step": "1. Abstraction", "detail": "Expose only essential operations while hiding internal implementation details."},
                {"step": "2. Encapsulation", "detail": "Mark fields private and guard updates through validated public methods."},
                {"step": "3. Inheritance", "detail": "Create specialized subclasses extending a reusable base class."},
                {"step": "4. Polymorphism", "detail": "Invoke one shared method name that behaves uniquely for each concrete subclass."},
            ],
            "components_used": ["Four Pillars Concept Charts", "Java Code Walkthrough Panels", "Real-World Analogy Diagrams"],
            "technologies_involved": ["Java", "Abstraction", "Encapsulation", "Inheritance", "Polymorphism"],
            "key_terminology": [
                {"term": "Abstraction", "definition": "Showing essential features while hiding unnecessary background details."},
                {"term": "Encapsulation", "definition": "Wrapping data and methods together into a single unit with controlled access."},
                {"term": "Inheritance", "definition": "Acquiring properties and methods of a parent class by a child class."},
                {"term": "Polymorphism", "definition": "Ability of one interface or method to take multiple forms (overloading/overriding)."},
            ],
            "advantages": ["Improves modularity and readability", "Encourages code reuse via inheritance", "Protects internal state with encapsulation"],
            "limitations": ["Over-engineered hierarchies can become harder to trace for tiny scripts"],
            "charts": [
                {"chart_number": 1, "title": "The Four Pillars of OOP", "description": "Visual overview connecting Abstraction, Encapsulation, Inheritance, and Polymorphism with Java examples.", "subtopics": ["Abstraction", "Encapsulation", "Inheritance", "Polymorphism"]},
            ],
            "simulations": [
                {"component_key": "OOPConceptSimulator", "title": "Interactive Java OOP Four-Pillar Playground", "description": "Switch across Abstraction, Encapsulation, Inheritance, and Polymorphism, inspect Java snippets, and run interactive state transitions.", "config": {}},
            ],
        },
    )
