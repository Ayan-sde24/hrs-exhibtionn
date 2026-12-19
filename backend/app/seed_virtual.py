from sqlalchemy.orm import Session

from app.models import (
    ClassSection,
    ExhibitionRoom,
    Panorama,
    PanoramaHotspot,
    Project,
    ProjectGroup,
    QRCodeRecord,
    RoomLayoutElement,
    RoomZone,
    SchoolClass,
    SectionProjectAssignment,
    WebsiteSetting,
)


def seed_virtual_exhibition(db: Session) -> None:
    """Idempotently seed the immersive virtual CS exhibition without touching existing data."""
    # Ensure production domain setting exists for QR codes (never hardcode localhost!)
    if not db.query(WebsiteSetting).filter(WebsiteSetting.key == "public_base_url").first():
        db.add(
            WebsiteSetting(
                key="public_base_url",
                value="",
                label="Production Public Domain URL for QR Codes (e.g. https://exhibition.holyrockschool.org)",
                group_name="exhibition",
            )
        )
        db.flush()

    # 1. Exhibition Room
    room = db.query(ExhibitionRoom).filter(ExhibitionRoom.slug == "cs-exhibition-room").first()
    if not room:
        room = ExhibitionRoom(
            name="Computer Science Exhibition Room",
            slug="cs-exhibition-room",
            description=(
                "Illustrative top-down layout representing Holy Rock School's Computer Science "
                "Exhibition room with multiple rows of exhibition tables, display boards, "
                "central walking aisle, and class-wise zones. All positions are fully editable "
                "from the Virtual Exhibition Manager."
            ),
            width_ratio=16.0,
            height_ratio=10.0,
            is_published=True,
            is_draft=False,
        )
        db.add(room)
        db.flush()

    # 2. Two ClassSections per class (Section 1 & Section 2)
    classes = db.query(SchoolClass).order_by(SchoolClass.display_order).all()
    class_by_slug = {c.slug: c for c in classes}
    sections_by_class: dict[int, list[ClassSection]] = {}

    for sc in classes:
        sec_list: list[ClassSection] = []
        for num in (1, 2):
            slug = f"section-{num}"
            sec = (
                db.query(ClassSection)
                .filter(ClassSection.class_id == sc.id, ClassSection.slug == slug)
                .first()
            )
            if not sec:
                sec = ClassSection(
                    class_id=sc.id,
                    section_number=num,
                    slug=slug,
                    title=f"{sc.name} – Section {num}",
                    subtitle=(
                        "Display Row A • Working Models & Interactive Charts"
                        if num == 1
                        else "Display Row B • Projects, Charts & Demonstrations"
                    ),
                    description=(
                        f"Explore {sc.name}'s Section {num} physical exhibition displays, "
                        "project photographs, explanatory charts, interactive simulations, and student teams."
                    ),
                    display_order=num,
                    is_published=True,
                    is_draft=False,
                )
                db.add(sec)
                db.flush()
            sec_list.append(sec)
        sections_by_class[sc.id] = sec_list

    # 3. Assign existing projects across Section 1 & Section 2 (idempotent, never overwrites admin moves)
    for sc in classes:
        secs = sections_by_class[sc.id]
        groups = (
            db.query(ProjectGroup)
            .filter(ProjectGroup.class_id == sc.id)
            .order_by(ProjectGroup.display_order)
            .all()
        )
        class_projects: list[Project] = []
        for g in groups:
            projs = (
                db.query(Project)
                .filter(Project.group_id == g.id)
                .order_by(Project.display_order)
                .all()
            )
            class_projects.extend(projs)

        for idx, proj in enumerate(class_projects):
            exists = (
                db.query(SectionProjectAssignment)
                .filter(SectionProjectAssignment.project_id == proj.id)
                .first()
            )
            if not exists:
                # Split evenly: first half -> Section 1, second half -> Section 2
                # For single-project class (Class 9B), assign to Section 1 initially
                sec = secs[0] if (len(class_projects) == 1 or idx < (len(class_projects) + 1) // 2) else secs[1]
                db.add(
                    SectionProjectAssignment(
                        section_id=sec.id,
                        project_id=proj.id,
                        position_label=f"Table {idx + 1}",
                        display_order=idx + 1,
                    )
                )
    db.flush()

    # 4. Illustrative Room Zones (normalized 0–100 coordinates; admin can drag/resize freely!)
    if db.query(RoomZone).filter(RoomZone.room_id == room.id).count() == 0:
        zone_specs = [
            ("class-8a", "Class 8A", "#06B6D4", 5, 10, 36, 26, "Web protocols, connectivity hardware, cloud, DNS & Java fundamentals."),
            ("class-8b", "Class 8B", "#2563EB", 59, 10, 36, 26, "Bus, Star, Ring & Mesh topologies paired with Java charts."),
            ("class-9a", "Class 9A", "#6366F1", 5, 42, 36, 26, "ANN & OOP foundations plus Cyber Attacks sorting gate."),
            ("class-9b", "Class 9B", "#7C3AED", 59, 42, 36, 26, "A* Path Finding Algorithm & Java tokens/errors."),
            ("class-xi", "Class XI Computer Science", "#0EA5E9", 18, 72, 64, 21, "Logic Gates, Cyber Security & Object-Oriented Programming."),
        ]
        zone_map: dict[str, RoomZone] = {}
        for order, (cslug, label, color, x, y, w, h, desc) in enumerate(zone_specs, start=1):
            sc = class_by_slug.get(cslug)
            z = RoomZone(
                room_id=room.id,
                class_id=sc.id if sc else None,
                label=label,
                color=color,
                pos_x=x,
                pos_y=y,
                width=w,
                height=h,
                description=desc,
                display_order=order,
                is_published=True,
            )
            db.add(z)
            db.flush()
            zone_map[cslug] = z

        # 5. Physical Room Layout Elements (Entrance, Central Aisle, Tables, Display Boards, Section Markers)
        elements = [
            # Main entrance & central aisle
            ("entrance", "MAIN ENTRANCE", 40, 2, 20, 5.5, "#10B981", None, None, {}),
            ("aisle", "Central Walking Aisle", 43, 8, 14, 62, "#1E293B", None, None, {"orientation": "vertical"}),
            # Class 8A rows + boards + markers
            ("table", "8A Table Row 1", 7, 17, 14, 5.5, "#0E7490", zone_map["class-8a"].id, sections_by_class[class_by_slug["class-8a"].id][0].id if "class-8a" in class_by_slug else None, {}),
            ("table", "8A Table Row 2", 24, 17, 14, 5.5, "#0E7490", zone_map["class-8a"].id, sections_by_class[class_by_slug["class-8a"].id][1].id if "class-8a" in class_by_slug else None, {}),
            ("board", "8A Display Boards", 7, 25, 31, 3.2, "#38BDF8", zone_map["class-8a"].id, None, {}),
            # Class 8B rows + boards
            ("table", "8B Table Row 1", 61, 17, 14, 5.5, "#1D4ED8", zone_map["class-8b"].id, sections_by_class[class_by_slug["class-8b"].id][0].id if "class-8b" in class_by_slug else None, {}),
            ("table", "8B Table Row 2", 78, 17, 14, 5.5, "#1D4ED8", zone_map["class-8b"].id, sections_by_class[class_by_slug["class-8b"].id][1].id if "class-8b" in class_by_slug else None, {}),
            ("board", "8B Display Boards", 61, 25, 31, 3.2, "#60A5FA", zone_map["class-8b"].id, None, {}),
            # Class 9A rows + boards
            ("table", "9A1 Table", 7, 49, 14, 5.5, "#4338CA", zone_map["class-9a"].id, sections_by_class[class_by_slug["class-9a"].id][0].id if "class-9a" in class_by_slug else None, {}),
            ("table", "9A2 Table", 24, 49, 14, 5.5, "#4338CA", zone_map["class-9a"].id, sections_by_class[class_by_slug["class-9a"].id][1].id if "class-9a" in class_by_slug else None, {}),
            ("board", "9A Display Boards", 7, 57, 31, 3.2, "#818CF8", zone_map["class-9a"].id, None, {}),
            # Class 9B rows + boards
            ("table", "9B A* Table", 61, 49, 14, 5.5, "#6D28D9", zone_map["class-9b"].id, sections_by_class[class_by_slug["class-9b"].id][0].id if "class-9b" in class_by_slug else None, {}),
            ("table", "9B Charts Table", 78, 49, 14, 5.5, "#6D28D9", zone_map["class-9b"].id, sections_by_class[class_by_slug["class-9b"].id][1].id if "class-9b" in class_by_slug else None, {}),
            ("board", "9B Display Boards", 61, 57, 31, 3.2, "#A78BFA", zone_map["class-9b"].id, None, {}),
            # Class XI rows + boards
            ("table", "XI Sec 1 Tables", 22, 80, 24, 5.5, "#0369A1", zone_map["class-xi"].id, sections_by_class[class_by_slug["class-xi"].id][0].id if "class-xi" in class_by_slug else None, {}),
            ("table", "XI Sec 2 Tables", 54, 80, 24, 5.5, "#0369A1", zone_map["class-xi"].id, sections_by_class[class_by_slug["class-xi"].id][1].id if "class-xi" in class_by_slug else None, {}),
            ("board", "XI Rear Showcase Boards", 22, 88, 56, 3.0, "#38BDF8", zone_map["class-xi"].id, None, {}),
        ]
        for idx, (etype, label, x, y, w, h, color, zid, sid, meta) in enumerate(elements, start=1):
            db.add(
                RoomLayoutElement(
                    room_id=room.id,
                    zone_id=zid,
                    section_id=sid,
                    element_type=etype,
                    label=label,
                    pos_x=x,
                    pos_y=y,
                    width=w,
                    height=h,
                    color=color,
                    meta=meta,
                    display_order=idx,
                )
            )
    db.flush()

    # 6. Five default Panorama Viewpoints (image_url blank until genuine 360° image is uploaded!)
    if db.query(Panorama).filter(Panorama.room_id == room.id).count() == 0:
        zones = db.query(RoomZone).filter(RoomZone.room_id == room.id).all()
        z_by_label = {z.label: z.id for z in zones}
        panos_spec = [
            ("room-entrance", "Room Entrance", "Initial viewpoint looking down the central aisle.", 50, 9, None),
            ("central-area", "Central Exhibition Area", "Standing in the middle aisle between Class 8 and Class 9 rows.", 50, 39, None),
            ("left-row", "Left Exhibition Row", "Alongside Class 8A and Class 9A working models.", 39, 38, z_by_label.get("Class 8A")),
            ("right-row", "Right Exhibition Row", "Alongside Class 8B and Class 9B exhibition tables.", 61, 38, z_by_label.get("Class 8B")),
            ("rear-area", "Rear Exhibition Area", "In front of the Class XI Computer Science showcase.", 50, 68, z_by_label.get("Class XI Computer Science")),
        ]
        created_panos: dict[str, Panorama] = {}
        for idx, (slug, title, desc, px, py, zid) in enumerate(panos_spec, start=1):
            p = Panorama(
                room_id=room.id,
                zone_id=zid,
                title=title,
                slug=slug,
                description=desc,
                image_url="",
                initial_pitch=0.0,
                initial_yaw=0.0,
                initial_hfov=100.0,
                pos_x=px,
                pos_y=py,
                display_order=idx,
                is_published=True,
            )
            db.add(p)
            db.flush()
            created_panos[slug] = p

        # Link default navigation hotspots between viewpoints
        db.add(
            PanoramaHotspot(
                panorama_id=created_panos["room-entrance"].id,
                hotspot_type="scene",
                pitch=0,
                yaw=0,
                label="Move to Central Area",
                target_panorama_id=created_panos["central-area"].id,
                display_order=1,
            )
        )
        db.add(
            PanoramaHotspot(
                panorama_id=created_panos["central-area"].id,
                hotspot_type="scene",
                pitch=0,
                yaw=-90,
                label="Left Exhibition Row",
                target_panorama_id=created_panos["left-row"].id,
                display_order=1,
            )
        )
        db.add(
            PanoramaHotspot(
                panorama_id=created_panos["central-area"].id,
                hotspot_type="scene",
                pitch=0,
                yaw=90,
                label="Right Exhibition Row",
                target_panorama_id=created_panos["right-row"].id,
                display_order=2,
            )
        )
        db.add(
            PanoramaHotspot(
                panorama_id=created_panos["central-area"].id,
                hotspot_type="scene",
                pitch=0,
                yaw=0,
                label="Rear Showcase (Class XI)",
                target_panorama_id=created_panos["rear-area"].id,
                display_order=3,
            )
        )
    db.flush()

    # 7. Sync default QR Code Records (idempotent)
    sync_qr_records(db)


def sync_qr_records(db: Session) -> int:
    """Ensure QRCodeRecord entries exist for department, virtual room, every section, and every project."""
    created = 0

    def ensure(label: str, entity_type: str, target_path: str, entity_id: int | None = None, notes: str = "") -> None:
        nonlocal created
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
            created += 1

    ensure("Computer Science Department Landing", "department", "/cs-department", None, "Main entrance poster QR")
    ensure("Virtual Exhibition Room Map", "room", "/cs-department/virtual-tour", None, "Interactive room tour entry QR")

    sections = db.query(ClassSection).order_by(ClassSection.class_id, ClassSection.section_number).all()
    for sec in sections:
        ensure(
            f"{sec.school_class.name} – Section {sec.section_number}",
            "section",
            f"/cs-department/{sec.school_class.slug}/{sec.slug}",
            sec.id,
            f"Physical display board QR for {sec.school_class.name} Section {sec.section_number}",
        )

    projects = db.query(Project).order_by(Project.id).all()
    for p in projects:
        ensure(
            f"{p.group.code} — {p.title}",
            "project",
            f"/project/{p.slug}",
            p.id,
            f"Project booth QR ({p.group.school_class.name})",
        )

    db.flush()
    return created
