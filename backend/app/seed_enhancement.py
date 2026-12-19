from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from app.models import (
    ImageSlot,
    QRCodeRecord,
    SchoolClass,
    Subject,
    TourChapter,
    TourHotspot,
    VirtualTour,
)


def run_safe_schema_upgrades(engine: Engine) -> None:
    """Safely add new nullable/default columns to existing tables without dropping data."""
    inspector = inspect(engine)
    existing_tables = set(inspector.get_table_names())

    additions = [
        ("faculty_members", "department", "VARCHAR(120) DEFAULT ''"),
        ("projects", "educational_objectives", "TEXT"),
        ("projects", "video_url", "VARCHAR(500)"),
    ]
    with engine.begin() as conn:
        for table, col, col_type in additions:
            if table in existing_tables:
                cols = {c["name"] for c in inspector.get_columns(table)}
                if col not in cols:
                    conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {col} {col_type}"))


def seed_enhancement(db: Session) -> None:
    """Idempotently seed 11 homepage slots, 6 about slots, subjects, virtual tour & extra QRs."""
    _seed_image_slots(db)
    _seed_subjects(db)
    _seed_virtual_tour(db)
    _seed_extra_qr_records(db)
    db.commit()


def _seed_image_slots(db: Session) -> None:
    homepage_slots = [
        ("home_hero", "Main Hero Background Photograph", "Full-width school photograph behind the main editorial heading.", "16/9", 1),
        ("home_school_building", "School Building Photograph", "Primary architectural photograph of the school building.", "16/10", 2),
        ("home_campus", "Campus Photograph", "Open campus, courtyard or grounds.", "16/10", 3),
        ("home_classroom", "Classroom Photograph", "Learning environment inside a classroom.", "4/3", 4),
        ("home_student_learning", "Student Learning Photograph", "Students engaged in practical or classroom learning.", "4/3", 5),
        ("home_faculty", "Faculty Photograph", "Educators mentoring or teaching.", "4/3", 6),
        ("home_sports", "Sports Photograph", "Athletics, basketball, badminton or handball.", "16/10", 7),
        ("home_cultural", "Cultural Activity Photograph", "Music, stage performances or creative programmes.", "4/3", 8),
        ("home_celebration", "School Celebration Photograph", "Annual function, festivals or school celebrations.", "4/3", 9),
        ("home_cs_department", "Computer Science Department Photograph", "Computer laboratory or department showcase.", "16/10", 10),
        ("home_exhibition", "Exhibition Photograph", "Physical science and computer exhibition display hall.", "16/10", 11),
    ]
    about_slots = [
        ("about_history", "Institutional History Photograph", "Archival or heritage photograph representing the school since 1982.", "16/10", 1),
        ("about_campus", "School Campus Photograph", "Wide photograph of the school grounds.", "16/10", 2),
        ("about_building", "School Building Photograph", "Facade or main academic block.", "4/3", 3),
        ("about_classroom", "Classroom Photograph", "Inside a classroom.", "4/3", 4),
        ("about_student_activity", "Student Activity Photograph", "Collaborative learning or co-curricular moment.", "4/3", 5),
        ("about_event", "School Event Photograph", "Annual gathering, assembly or celebration.", "16/9", 6),
    ]

    for key, label, desc, ratio, order in homepage_slots:
        if not db.query(ImageSlot).filter(ImageSlot.slot_key == key).first():
            db.add(
                ImageSlot(
                    slot_key=key,
                    page_scope="homepage",
                    label=label,
                    description=desc,
                    aspect_ratio=ratio,
                    display_order=order,
                    is_visible=True,
                )
            )
    for key, label, desc, ratio, order in about_slots:
        if not db.query(ImageSlot).filter(ImageSlot.slot_key == key).first():
            db.add(
                ImageSlot(
                    slot_key=key,
                    page_scope="about",
                    label=label,
                    description=desc,
                    aspect_ratio=ratio,
                    display_order=order,
                    is_visible=True,
                )
            )
    db.flush()


def _seed_subjects(db: Session) -> None:
    subjects = [
        ("Networking & Web", "networking-web", "Client-server communication, HTTP/HTTPS, FTP, TCP/IP and SMTP."),
        ("Network Hardware", "network-hardware", "Modems, routers, hubs, switches, gateways and bandwidth."),
        ("Network Topologies", "network-topologies", "Bus, Star, Ring and Mesh topologies across PAN, LAN, CAN and WAN."),
        ("Cloud Computing", "cloud-computing", "Distributed storage, redundancy and cloud service models."),
        ("Web Architecture", "web-architecture", "URL anatomy, DNS resolution and hypertext navigation."),
        ("Java Programming", "java-programming", "Tokens, operators, Scanner input, control flow and error handling."),
        ("Algorithms & AI", "algorithms-ai", "A* shortest-path search and simplified Artificial Neural Networks."),
        ("Digital Electronics", "digital-electronics", "Fundamental logic gates, Boolean algebra and truth tables."),
        ("Cyber Security", "cyber-security", "Phishing, spam filtering, malware concepts and password hygiene."),
        ("Object-Oriented Programming", "oop", "Abstraction, encapsulation, inheritance and polymorphism."),
    ]
    for idx, (name, slug, desc) in enumerate(subjects, start=1):
        if not db.query(Subject).filter(Subject.slug == slug).first():
            db.add(Subject(name=name, slug=slug, description=desc, display_order=idx, is_published=True))
    db.flush()


def _seed_virtual_tour(db: Session) -> None:
    tour = db.query(VirtualTour).filter(VirtualTour.slug == "main-campus-tour").first()
    if not tour:
        tour = VirtualTour(
            slug="main-campus-tour",
            title="Take a Walk Through Holy Rock School",
            subtitle="Explore our campus, learning spaces, activities and student experiences through a guided virtual journey.",
            description=(
                "Use the chapter controls below to jump to specific areas of the campus walkthrough "
                "video once uploaded by the school administration. You may also browse supporting "
                "photographs, the interactive exhibition room map, and any uploaded 360-degree panoramas."
            ),
            is_published=True,
            is_draft=False,
        )
        db.add(tour)
        db.flush()

    if db.query(TourChapter).filter(TourChapter.tour_id == tour.id).count() == 0:
        chapters = [
            (1, "school-entrance", "School Gate and Entrance", "Arrival at Holy Rock School, Burdwan.", 0, "/virtual-tour#school-entrance"),
            (2, "campus", "Campus Overview", "Walkway, grounds and outdoor spaces across the campus.", 35, "/virtual-tour#campus"),
            (3, "facilities", "School Building and Facilities", "Academic block, corridors and core facilities.", 70, "/virtual-tour#facilities"),
            (4, "classrooms", "Classrooms", "Everyday learning environments across primary, secondary and ISC wings.", 105, "/virtual-tour#classrooms"),
            (5, "activity-areas", "Activity Areas", "Sports courts, assembly spaces and co-curricular areas.", 140, "/virtual-tour#activity-areas"),
            (6, "cs-department", "Computer Science Department", "Inside the computer department and student innovation space.", 175, "/cs-department"),
            (7, "exhibition-rooms", "Exhibition Rooms", "Physical exhibition tables, display boards and working models.", 210, "/cs-department/virtual-tour"),
        ]
        created: dict[str, TourChapter] = {}
        for num, slug, title, desc, ts, route in chapters:
            ch = TourChapter(
                tour_id=tour.id,
                chapter_number=num,
                slug=slug,
                title=title,
                description=desc,
                timestamp_seconds=ts,
                linked_route=route,
                display_order=num,
                is_published=True,
            )
            db.add(ch)
            db.flush()
            created[slug] = ch

        hotspots = [
            (created["cs-department"].id, "Visit Computer Science Department", "Browse department projects and simulators.", "/cs-department", 175),
            (created["exhibition-rooms"].id, "Open Exhibition Catalogue", "Explore classes, sections and displays.", "/exhibition", 210),
            (created["classrooms"].id, "About Our Curriculum", "View ICSE and ISC educational stages.", "/about", 105),
        ]
        for idx, (cid, lbl, desc, url, ts) in enumerate(hotspots, start=1):
            db.add(
                TourHotspot(
                    tour_id=tour.id,
                    chapter_id=cid,
                    label=lbl,
                    description=desc,
                    target_url=url,
                    timestamp_seconds=ts,
                    display_order=idx,
                )
            )
    db.flush()


def _seed_extra_qr_records(db: Session) -> None:
    def ensure(label: str, entity_type: str, target_path: str, entity_id: int | None = None, notes: str = "") -> None:
        if not db.query(QRCodeRecord).filter(QRCodeRecord.target_path == target_path).first():
            db.add(
                QRCodeRecord(
                    label=label,
                    entity_type=entity_type,
                    entity_id=entity_id,
                    target_path=target_path,
                    notes=notes,
                    is_active=True,
                )
            )

    ensure("Holy Rock School Main Website", "school", "/", None, "Homepage QR code")
    ensure("General Exhibition Catalogue", "exhibition", "/exhibition", None, "Exhibition homepage QR code")
    ensure("Dedicated Virtual Tour", "tour", "/virtual-tour", None, "Campus walkthrough video tour QR code")
    for sc in db.query(SchoolClass).order_by(SchoolClass.display_order).all():
        ensure(f"{sc.name} Exhibition Page", "class", f"/exhibition/{sc.slug}", sc.id, f"Class page QR for {sc.name}")
    db.flush()
