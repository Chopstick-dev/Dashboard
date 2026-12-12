// 🔴 วางลิงก์ Web App URL (ที่ลงท้ายด้วย /exec) จาก Google Apps Script ตรงนี้
const DEFAULT_BACKEND_URL = 'https://script.google.com/macros/s/AKfycbxh3qDjxB5OQALdYeExh4OXVZ_biVw94SIN_3aGTnucfKSFYMYEiPWeZ7fnOmVuhHs7Xg/exec';

const STORAGE_KEY = 'onesqa_smartschool_sar_v2';
const BACKEND_STORAGE_KEY = 'onesqa_smartschool_backend_v1';

const driveFolder = id => `https://drive.google.com/drive/folders/${id}`;
const DRIVE_LINKS = {
    main: driveFolder('1YZQhG1bqty6zYjqYRLtK2lWR2BIiW6Yo'),
    basic: {
        root: driveFolder('1lz7Id9szEzNVeRdk8tbUNtIwgqmiVZFo'),
        '1': driveFolder('1o7TaTA1TjjHbv_3Q-Hm7e0YPZOI2Nhs1'),
        '2': driveFolder('1CIEO12FzhOlg9v7bTNTNxvIaAFiDtTxy'),
        '3': driveFolder('1eoYe7UTjLAi9tKadeLfKtKkRRKwETlGH')
    },
    early: {
        root: driveFolder('1PuKNZ2tz-mL6Z3rw7ZwJnP63LrkG-n3F'),
        '1': driveFolder('1ext9cZ6tAAv9vJfN9Zzcn2kxgGiJugt1'),
        '2': driveFolder('17PA6llp-T-czUXzGjXbFx4aibdN8uNki'),
        '3': driveFolder('11St_IqfWrZj1JXeuXISoKr0piHY1ztyf')
    }
};

// โครงสร้างระดับประถมศึกษา ตามโฟลเดอร์ Google Drive (ตรวจเมื่อ 12 ธ.ค. 2569)
// [ตัวชี้วัด, ชื่อ, ID โฟลเดอร์, มีไฟล์แล้วหรือยัง]
const DRIVE_VERSION = '2026-12-12';
const BASIC_TREE = [
    { id: 1, title: 'มาตรฐานที่ 1: ผลลัพธ์ของการเรียนรู้', shortTitle: 'มฐ.1 ผลลัพธ์การเรียนรู้', items: [
        ['1.1', 'ผู้เรียนมีสมรรถนะตามหลักสูตรสถานศึกษา', '1tT7Bms4yPVSOan6EoB_KfS2gwF1UtcrC', true],
        ['1.2', 'ผู้เรียนมีคุณลักษณะที่พึงประสงค์ตามหลักสูตรสถานศึกษา', '1mrDYrDcsXDFiLJf2Vkid9zQAwF-Ql3Nj', true],
        ['1.3', 'ผู้เรียนสามารถนำตนเองในการเรียนรู้', '17q7QaxD8xBwsC1eX2cAceBYiJHViY_8v', false]
    ]},
    { id: 2, title: 'มาตรฐานที่ 2: การพัฒนาคุณภาพการบริหารจัดการศึกษา', shortTitle: 'มฐ.2 การบริหารจัดการ', items: [
        ['2.1', 'วิสัยทัศน์ พันธกิจและค่านิยมของสถานศึกษา', '1Z1rsNhOZ90W7QOOJEvW92C7sci5SBT5c', true],
        ['2.2', 'นโยบาย ทิศทาง กลยุทธ์และแผนงานสอดคล้องกับวิสัยทัศน์และพันธกิจ', '1RcN3ay4p1uAcu846_BauT8v3rH_ok-FX', true],
        ['2.3', 'ผู้บริหารสถานศึกษามีภาวะผู้นำทางวิชาการและบริหารจัดการด้วยหลักธรรมาภิบาล', '1c_Db-Lrw1pjUcgRJKQO1Eg2qDGak6425', true],
        ['2.4', 'แผนงานและการดำเนินงานด้านการพัฒนาครูและบุคลากรทางการศึกษา', '1stctdstBfYv31RZsujGeR_uMjGF3mYJ_', true],
        ['2.5', 'กระบวนการนิเทศการปฏิบัติงานของครูและบุคลากรทางการศึกษาอย่างเป็นระบบ', '1T8kNsZe-NZ6hJN_NVpQKK-yDU1XcmumL', true],
        ['2.6', 'การใช้สื่อ อุปกรณ์ ระบบเทคโนโลยีเพื่อสนับสนุนการจัดการศึกษา', '1OEC17-1hDK7U4gy-vv2uFjKWzocipcxI', true],
        ['2.7', 'การจัดสภาพแวดล้อม อาคารสถานที่ ปลอดภัยและถูกสุขลักษณะ', '1cmgDmpW--4GeIoQfcPyBQt7bHNWpmIgB', true],
        ['2.8', 'สวัสดิการ สวัสดิภาพ แนวทางการป้องกันโรค อุบัติภัย ภัยพิบัติ', '1Wuu8a4N4kIpJ36ff3ZoYm7uZVfBHD_z3', true],
        ['2.9', 'ระบบและกระบวนการช่วยเหลือผู้เรียน', '1U25Lt3KuZEqV4l9AJC0onBn8ieb1b5vz', true],
        ['2.10', 'การเสริมสร้างเครือข่ายผู้ปกครอง องค์กร และชุมชน เพื่อความร่วมมือในการสนับสนุนการจัดการเรียนรู้และพัฒนาผู้เรียน', '1V1fOCP1JZQFhsQE2UVklfjr8AnZoiYn7', true]
    ]},
    { id: 3, title: 'มาตรฐานที่ 3: กระบวนการจัดการเรียนการสอนที่เน้นผู้เรียนเป็นสำคัญ', shortTitle: 'มฐ.3 การจัดการเรียนการสอน', items: [
        ['3.1', 'การออกแบบหลักสูตรและแผนการจัดการเรียนรู้ที่เสริมสร้างสมรรถนะและคุณลักษณะที่พึงประสงค์', '1USGVEJb8dODlIWuChulpnzQcMgl2q8Ih', true],
        ['3.2', 'การจัดกิจกรรมการเรียนรู้ที่เสริมสร้างสมรรถนะและคุณลักษณะที่พึงประสงค์', '1DYVdBBKHTNvQKObin75qdhijfCRkRBer', true],
        ['3.3', 'ครูวัดและประเมินผลการเรียนรู้ของผู้เรียนอย่างเป็นระบบและต่อเนื่อง', '10diafGmrPCvRGGxAsFG_gKwxpExZG4Ku', true]
    ]}
];

// ปรับข้อมูล (ค่าเริ่มต้น / ที่บันทึกไว้ในเครื่อง / จาก Google Sheets) ให้ตรงกับ Drive ครั้งเดียว
function alignWithDrive(data) {
    if (!data?.levels?.basic || !data.levels.early || data.driveVersion === DRIVE_VERSION) return data;
    const basic = data.levels.basic, early = data.levels.early;
    const oldStandards = basic.standards || [];
    const oldItems = oldStandards.flatMap(s => s.items);

    // เก็บคะแนน/สรุป SAR ของตัวชี้วัดชุดเดิมไว้ ไม่ให้หาย
    if (oldItems.some(i => Number(i.current) > 0 || i.sarSummary)) data.legacyBasicStandards = oldStandards;

    basic.standards = BASIC_TREE.map(std => ({
        id: std.id, title: std.title, shortTitle: std.shortTitle, driveUrl: DRIVE_LINKS.basic[std.id],
        items: std.items.map(([id, name]) => {
            const full = `${id} ${name}`;
            const same = oldItems.find(i => i.name === full);
            return { id, name: full, current: same?.current || 0, target: same?.target || 5, sarSummary: same?.sarSummary || '' };
        })
    }));

    const oldMain = u => !u || u === DRIVE_LINKS.main;
    const untouched = e => e.id <= 9 && e.status === 'not_started' && (oldMain(e.driveUrl) || e.driveUrl === DRIVE_LINKS.basic[e.standard]) && !e.note && !e.fileData && !e.fileName;
    const kept = (basic.evidence || []).filter(e => !untouched(e));
    const added = BASIC_TREE.flatMap(std => std.items.map(([id, name, folder, hasFiles]) => ({
        id: 2000 + std.id * 100 + Number(id.split('.')[1]),
        title: `แฟ้มหลักฐาน ${id} ${name}`, standard: String(std.id), indicator: id, media: 'doc', owner: 'ยังไม่ระบุ',
        status: hasFiles ? 'in_progress' : 'not_started', driveUrl: driveFolder(folder),
        note: hasFiles ? 'มีไฟล์ในโฟลเดอร์ รอตรวจความครบถ้วน' : 'ยังไม่มีไฟล์ในโฟลเดอร์'
    })));
    basic.evidence = added.concat(kept.filter(e => !added.some(a => a.id === e.id)));

    (early.standards || []).forEach(s => { s.driveUrl = DRIVE_LINKS.early[s.id] || DRIVE_LINKS.early.root; });
    (early.evidence || []).forEach(e => { if (oldMain(e.driveUrl)) e.driveUrl = DRIVE_LINKS.early[e.standard] || DRIVE_LINKS.early.root; });

    data.driveVersion = DRIVE_VERSION;
    return data;
}

const QUALITY_LEVELS = {
    1: { label: 'กำลังพัฒนา', color: 'bg-rose-100 text-rose-700' },
    2: { label: 'ปานกลาง', color: 'bg-amber-100 text-amber-700' },
    3: { label: 'ดี', color: 'bg-sky-100 text-sky-700' },
    4: { label: 'ดีเลิศ', color: 'bg-blue-100 text-blue-700' },
    5: { label: 'ยอดเยี่ยม', color: 'bg-emerald-100 text-emerald-700' }
};

const STATUS_MAP = {
    not_started: { label: 'รออัปโหลด', badge: 'bg-slate-100 text-slate-600 border-slate-200', next: 'in_progress' },
    in_progress: { label: 'กำลังจัดทำ', badge: 'bg-amber-50 text-amber-700 border-amber-200', next: 'completed' },
    completed: { label: 'อัปโหลดครบแล้ว', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', next: 'not_started' }
};

const MEDIA_MAP = {
    pdf: { label: 'ไฟล์ PDF', icon: 'fa-file-pdf', badge: 'bg-rose-50 text-rose-700 border-rose-200' },
    image: { label: 'รูปภาพ', icon: 'fa-images', badge: 'bg-sky-50 text-sky-700 border-sky-200' },
    video: { label: 'คลิปวิดีโอ', icon: 'fa-video', badge: 'bg-purple-50 text-purple-700 border-purple-200' },
    doc: { label: 'เอกสาร/อื่นๆ', icon: 'fa-file-lines', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' }
};

const PAGE_META = {
    overview: { title: 'หน้าหลัก (Dashboard)', subtitle: 'ภาพรวมผลการประเมินคุณภาพภายใน มาตรฐานและตัวชี้วัด สมศ.' },
    standards: { title: 'มาตรฐานและตัวชี้วัด สมศ.', subtitle: 'ประเมินระดับคุณภาพรายตัวชี้วัด พร้อมเชื่อมโยงหลักฐานในระบบคลาวด์' },
    evidence: { title: 'คลังหลักฐานระบบคลาวด์', subtitle: 'จัดเก็บและตรวจสอบไฟล์ PDF, รูปภาพกิจกรรม และคลิปวิดีโอ แยกตามมาตรฐาน' },
    actionplan: { title: 'SAR', subtitle: 'รายงานการประเมินตนเองของสถานศึกษา และติดตามความคืบหน้าการดำเนินงาน' }
};

function getDefaultData() {
    return alignWithDrive({
        settings: { schoolName: 'ชื่อโรงเรียน (กดเพื่อแก้ไข)', academicYear: 'ปีการศึกษา 2568 (สพฐ.)', targetDate: '', logoUrl: '' },
        levels: {
            basic: {
                name: 'ระดับการศึกษาขั้นพื้นฐาน', shortName: 'ประถมศึกษา',
                standards: [
                    { id: 1, title: 'มาตรฐานที่ 1: คุณภาพของผู้เรียน', shortTitle: 'มฐ.1 คุณภาพผู้เรียน', driveUrl: DRIVE_LINKS.basic['1'], items: [
                        { id: '1.1', name: '1.1 ผลสัมฤทธิ์ทางวิชาการของผู้เรียน (RT ป.1, NT ป.3, O-NET ป.6 และ 8 กลุ่มสาระ)', current: 0, target: 5 },
                        { id: '1.2', name: '1.2 คุณลักษณะที่พึงประสงค์ของผู้เรียน (คุณธรรม จริยธรรม ภูมิใจในท้องถิ่น สุขภาวะ)', current: 0, target: 5 }
                    ]},
                    { id: 2, title: 'มาตรฐานที่ 2: กระบวนการบริหารและการจัดการ', shortTitle: 'มฐ.2 การบริหารจัดการ', driveUrl: DRIVE_LINKS.basic['2'], items: [
                        { id: '2.1', name: '2.1 มีเป้าหมาย วิสัยทัศน์ และพันธกิจที่สถานศึกษากำหนดชัดเจน', current: 0, target: 5 },
                        { id: '2.2', name: '2.2 มีระบบบริหารจัดการคุณภาพของสถานศึกษา (ระบบประกันคุณภาพภายใน PDCA)', current: 0, target: 5 },
                        { id: '2.3', name: '2.3 ดำเนินงานพัฒนาวิชาการและหลักสูตรสถานศึกษาที่เน้นคุณภาพผู้เรียนรอบด้าน', current: 0, target: 5 },
                        { id: '2.4', name: '2.4 พัฒนาครูและบุคลากรให้มีความเชี่ยวชาญทางวิชาชีพ (ID Plan / PLC)', current: 0, target: 5 },
                        { id: '2.5', name: '2.5 จัดสภาพแวดล้อมทางกายภาพ สังคม และเทคโนโลยีสารสนเทศที่เอื้อต่อการเรียนรู้', current: 0, target: 5 }
                    ]},
                    { id: 3, title: 'มาตรฐานที่ 3: กระบวนการจัดการเรียนการสอนที่เน้นผู้เรียนเป็นสำคัญ', shortTitle: 'มฐ.3 การจัดการเรียนการสอน', driveUrl: DRIVE_LINKS.basic['3'], items: [
                        { id: '3.1', name: '3.1 จัดการเรียนรู้ผ่านกระบวนการคิดและปฏิบัติจริง (Active Learning)', current: 0, target: 5 },
                        { id: '3.2', name: '3.2 ใช้สื่อ เทคโนโลยีสารสนเทศ และแหล่งเรียนรู้ที่เอื้อต่อการเรียนรู้', current: 0, target: 5 },
                        { id: '3.3', name: '3.3 มีการบริหารจัดการชั้นเรียนเชิงบวกและดูแลช่วยเหลือนักเรียนเป็นรายบุคคล', current: 0, target: 5 },
                        { id: '3.4', name: '3.4 ตรวจสอบและประเมินผู้เรียนอย่างเป็นระบบ และนำผลมาพัฒนาซ่อมเสริมผู้เรียน', current: 0, target: 5 },
                        { id: '3.5', name: '3.5 มีการแลกเปลี่ยนเรียนรู้และให้ข้อมูลสะท้อนกลับผ่านชุมชนการเรียนรู้ (PLC)', current: 0, target: 5 }
                    ]}
                ],
                evidence: [
                    { id: 1, title: 'รายงานผลสอบ RT ป.1, NT ป.3 และ O-NET ป.6 ย้อนหลัง 3 ปี', standard: '1', indicator: '1.1', media: 'pdf', owner: 'ฝ่ายวิชาการ', status: 'not_started', driveUrl: DRIVE_LINKS.basic['1'], note: '' },
                    { id: 2, title: 'ภาพกิจกรรมส่งเสริมคุณธรรม จริยธรรม และจิตอาสา ป.1–ป.6', standard: '1', indicator: '1.2', media: 'image', owner: 'ฝ่ายกิจการนักเรียน', status: 'not_started', driveUrl: DRIVE_LINKS.basic['1'], note: '' },
                    { id: 3, title: 'คลิปวิดีโอการอ่านคล่องเขียนคล่องและการนำเสนอโครงงานนักเรียน', standard: '1', indicator: '1.1', media: 'video', owner: 'กลุ่มสาระภาษาไทย', status: 'not_started', driveUrl: DRIVE_LINKS.basic['1'], note: '' },
                    { id: 4, title: 'แผนพัฒนาคุณภาพการศึกษา และแผนปฏิบัติการประจำปี 2568', standard: '2', indicator: '2.1', media: 'pdf', owner: 'ฝ่ายแผนงาน', status: 'not_started', driveUrl: DRIVE_LINKS.basic['2'], note: '' },
                    { id: 5, title: 'รายงานการประเมินตนเองของสถานศึกษา (SAR ประถม 68)', standard: '2', indicator: '2.2', media: 'pdf', owner: 'งานประกันคุณภาพ', status: 'not_started', driveUrl: DRIVE_LINKS.basic['2'], note: '' },
                    { id: 6, title: 'ภาพสภาพแวดล้อม ห้องเรียนอัจฉริยะ และระบบความปลอดภัยในโรงเรียน', standard: '2', indicator: '2.5', media: 'image', owner: 'ฝ่ายอาคารสถานที่', status: 'not_started', driveUrl: DRIVE_LINKS.basic['2'], note: '' },
                    { id: 7, title: 'แผนการจัดการเรียนรู้แบบ Active Learning ระดับชั้น ป.1–ป.6', standard: '3', indicator: '3.1', media: 'doc', owner: 'ครูประจำชั้น', status: 'not_started', driveUrl: DRIVE_LINKS.basic['3'], note: '' },
                    { id: 8, title: 'คลิปวิดีโอการจัดการเรียนรู้เชิงรุก (Active Learning) และสื่อดิจิทัล', standard: '3', indicator: '3.2', media: 'video', owner: 'งานสื่อและนวัตกรรม', status: 'not_started', driveUrl: DRIVE_LINKS.basic['3'], note: '' },
                    { id: 9, title: 'บันทึกการนิเทศการสอนภายใน และรายงานวงจร PLC ประจำปี 2568', standard: '3', indicator: '3.5', media: 'pdf', owner: 'งานนิเทศภายใน', status: 'not_started', driveUrl: DRIVE_LINKS.basic['3'], note: '' }
                ]
            },
            early: {
                name: 'ระดับปฐมวัย', shortName: 'ปฐมวัย',
                standards: [
                    { id: 1, title: 'มาตรฐานที่ 1: คุณภาพของเด็ก', shortTitle: 'มฐ.1 คุณภาพของเด็ก', driveUrl: DRIVE_LINKS.early['1'], items: [
                        { id: '1.1', name: '1.1 มีพัฒนาการด้านร่างกาย แข็งแรง มีสุขนิสัยที่ดี และดูแลความปลอดภัยของตนเองได้', current: 0, target: 5 },
                        { id: '1.2', name: '1.2 มีพัฒนาการด้านอารมณ์ จิตใจ ควบคุมและแสดงออกทางอารมณ์ได้', current: 0, target: 5 },
                        { id: '1.3', name: '1.3 มีพัฒนาการด้านสังคม ช่วยเหลือตนเอง และเป็นสมาชิกที่ดีของสังคม', current: 0, target: 5 },
                        { id: '1.4', name: '1.4 มีพัฒนาการด้านสติปัญญา สื่อสารได้ มีทักษะการคิดพื้นฐาน และแสวงหาความรู้ได้', current: 0, target: 5 }
                    ]},
                    { id: 2, title: 'มาตรฐานที่ 2: กระบวนการบริหารและการจัดการ', shortTitle: 'มฐ.2 การบริหารจัดการ', driveUrl: DRIVE_LINKS.early['2'], items: [
                        { id: '2.1', name: '2.1 มีหลักสูตรครอบคลุมพัฒนาการทั้ง 4 ด้าน สอดคล้องกับบริบทของท้องถิ่น', current: 0, target: 5 },
                        { id: '2.2', name: '2.2 จัดครูให้เพียงพอกับชั้นเรียนและส่งเสริมให้ครูมีความเชี่ยวชาญด้านการจัดประสบการณ์', current: 0, target: 5 },
                        { id: '2.3', name: '2.3 จัดสภาพแวดล้อมและสื่อเพื่อการเรียนรู้ อย่างปลอดภัย และเพียงพอ', current: 0, target: 5 },
                        { id: '2.4', name: '2.4 ให้บริการสื่อเทคโนโลยีสารสนเทศและสื่อการเรียนรู้เพื่อสนับสนุนการจัดประสบการณ์', current: 0, target: 5 }
                    ]},
                    { id: 3, title: 'มาตรฐานที่ 3: การจัดประสบการณ์ที่เน้นเด็กเป็นสำคัญ', shortTitle: 'มฐ.3 การจัดประสบการณ์', driveUrl: DRIVE_LINKS.early['3'], items: [
                        { id: '3.1', name: '3.1 จัดประสบการณ์ที่ส่งเสริมให้เด็กมีพัฒนาการทุกด้านอย่างสมดุลเต็มศักยภาพ', current: 0, target: 5 },
                        { id: '3.2', name: '3.2 สร้างโอกาสให้เด็กได้รับประสบการณ์ตรง เล่นและปฏิบัติอย่างมีความสุข', current: 0, target: 5 },
                        { id: '3.3', name: '3.3 จัดบรรยากาศที่เอื้อต่อการเรียนรู้ ใช้สื่อและเทคโนโลยีที่เหมาะสมกับวัย', current: 0, target: 5 },
                        { id: '3.4', name: '3.4 ประเมินพัฒนาการเด็กตามสภาพจริง และนำผลมาปรับปรุงการจัดประสบการณ์', current: 0, target: 5 }
                    ]}
                ],
                evidence: [
                    { id: 101, title: 'แบบประเมินพัฒนาการเด็กปฐมวัยทั้ง 4 ด้าน (อ.2–อ.3)', standard: '1', indicator: '1.1-1.4', media: 'pdf', owner: 'ครูปฐมวัย', status: 'not_started', driveUrl: DRIVE_LINKS.main, note: '' },
                    { id: 102, title: 'ภาพกิจกรรมส่งเสริมสุขนิสัย การแปรงฟัน และการเล่นกลางแจ้ง', standard: '1', indicator: '1.1', media: 'image', owner: 'ครูปฐมวัย', status: 'not_started', driveUrl: DRIVE_LINKS.main, note: '' },
                    { id: 103, title: 'หลักสูตรสถานศึกษาระดับปฐมวัย และแผนการจัดประสบการณ์', standard: '2', indicator: '2.1', media: 'pdf', owner: 'หัวหน้าสายชั้นปฐมวัย', status: 'not_started', driveUrl: DRIVE_LINKS.main, note: '' },
                    { id: 104, title: 'คลิปวิดีโอกิจกรรมบ้านนักวิทยาศาสตร์น้อยและการเรียนรู้ผ่านการเล่น', standard: '3', indicator: '3.2', media: 'video', owner: 'ครูปฐมวัย', status: 'not_started', driveUrl: DRIVE_LINKS.main, note: '' }
                ]
            }
        },
        actionPlan: [
            { id: 1, title: 'แต่งตั้งคณะกรรมการประกันคุณภาพภายในและจัดทำ SAR 2568', period: 'กุมภาพันธ์ 2569', owner: 'ผู้อำนวยการ / งานประกันคุณภาพ', desc: 'ออกคำสั่งแบ่งหน้าที่ความรับผิดชอบทั้งระดับปฐมวัยและประถมศึกษา', completed: false },
            { id: 2, title: 'อัปโหลดหลักฐาน PDF, รูปภาพ, คลิปวิดีโอ ลงโฟลเดอร์ Google Drive', period: 'มีนาคม 2569', owner: 'ครูทุกคน / ทุกฝ่ายงาน', desc: 'จัดเก็บไฟล์ลงโฟลเดอร์ มฐ.1, มฐ.2, มฐ.3 ในระบบคลาวด์ให้ครบทุกตัวชี้วัด', completed: false },
            { id: 3, title: 'จัดทำและตรวจทานรายงาน SAR ปีการศึกษา 2568 ฉบับสมบูรณ์', period: 'ต้นเมษายน 2569', owner: 'คณะกรรมการจัดทำ SAR', desc: 'วิเคราะห์ผล RT/NT/O-NET พัฒนาการปฐมวัย จุดเด่น และจุดควรพัฒนา', completed: false },
            { id: 4, title: 'เสนอคณะกรรมการสถานศึกษาขั้นพื้นฐานพิจารณาให้ความเห็นชอบ', period: 'กลางเมษายน 2569', owner: 'ฝ่ายบริหาร', desc: 'ประชุมอนุมัติรายงาน SAR และส่งเข้าระบบ e-SAR ต้นสังกัด', completed: false },
            { id: 5, title: 'ทดสอบลิงก์คลาวด์และซักซ้อมนำเสนอแดชบอร์ดในโหมดผู้ชม / ผู้ประเมิน สมศ.', period: 'พฤษภาคม 2569', owner: 'คณะครูและบุคลากรทุกคน', desc: 'ตรวจสอบความพร้อมทุกมาตรฐานก่อนวันตรวจเยี่ยมจริง', completed: false }
        ]
    });
}

let appData = loadData();
let currentLevel = 'basic';
let currentTab = 'overview';
let chartType = 'bar';
let mediaFilter = 'all';
let sarViewFilter = 'both';
let currentRole = 'VIEWER';
let currentRolePassword = '';
let isAssessorMode = true;
let standardsChartInstance = null;
let trendChartInstance = null;
let summaryDoughnutChartInstance = null;
let pendingLogoData = '';
let pendingEvidenceFile = null;
let confirmCallback = null;
let cloudPushTimer = null;
const sessionFileUrls = {};
const openStandards = new Set();

const safeUrl = u => /^https:\/\//i.test(u || '') ? u : '';
const isAppsScriptHost = () => Boolean(window.google && window.google.script && window.google.script.run);
const isAdmin = () => currentRole === 'ADMIN';
const canEdit = () => currentRole === 'ADMIN' || currentRole === 'EDITOR';

function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

function formatThaiDate(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return isNaN(d) ? dateStr : d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
}

function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-heading flex items-center gap-2.5';
    toast.innerHTML = `<i class="fa-solid fa-circle-check text-emerald-400"></i><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.3s'; setTimeout(() => toast.remove(), 300); }, 2600);
}

function openModal(id) { const el = document.getElementById(id); el.classList.remove('hidden'); el.classList.add('flex'); }
function closeModal(id) { const el = document.getElementById(id); el.classList.add('hidden'); el.classList.remove('flex'); }

function openConfirmModal(title, message, onConfirm) {
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;
    confirmCallback = onConfirm;
    openModal('modal-confirm');
}
document.getElementById('confirm-ok-btn').addEventListener('click', () => {
    if (typeof confirmCallback === 'function') confirmCallback();
    closeModal('modal-confirm');
});

// ================= ROLE & LOGIN =================
function applyRole(role, password = '', silent = false) {
    currentRole = role;
    currentRolePassword = password || '';
    isAssessorMode = (role === 'VIEWER');

    document.body.classList.remove('role-viewer', 'role-editor', 'role-admin', 'assessor-mode');
    if (role === 'ADMIN') document.body.classList.add('role-admin');
    else if (role === 'EDITOR') document.body.classList.add('role-editor');
    else document.body.classList.add('role-viewer', 'assessor-mode');

    const banner = document.getElementById('assessor-banner');
    const sbBadge = document.getElementById('sidebar-role-badge');
    const sbLogin = document.getElementById('sidebar-btn-login');
    const sbLogout = document.getElementById('sidebar-btn-logout');
    const hdPill = document.getElementById('header-role-pill');
    const hdLogin = document.getElementById('btn-header-login');
    const hdLogout = document.getElementById('btn-header-logout');

    banner.classList.toggle('hidden', role !== 'VIEWER');

    if (role === 'ADMIN') {
        sbBadge.textContent = 'ผู้ดูแลระบบ (Admin)';
        sbBadge.className = 'px-2 py-0.5 rounded-full bg-emerald-400/25 text-emerald-200 font-semibold text-[11px]';
        hdPill.innerHTML = '<i class="fa-solid fa-shield-halved text-emerald-600"></i><span>Admin</span>';
        hdPill.className = 'hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 font-heading text-xs font-semibold';
        sbLogin.classList.add('hidden'); sbLogout.classList.remove('hidden');
        hdLogin.classList.add('hidden'); hdLogout.classList.remove('hidden');
    } else if (role === 'EDITOR') {
        sbBadge.textContent = 'ผู้แก้ไข (Editor)';
        sbBadge.className = 'px-2 py-0.5 rounded-full bg-sky-400/25 text-sky-200 font-semibold text-[11px]';
        hdPill.innerHTML = '<i class="fa-solid fa-pen-to-square text-blue-600"></i><span>ผู้แก้ไข</span>';
        hdPill.className = 'hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 font-heading text-xs font-semibold';
        sbLogin.classList.add('hidden'); sbLogout.classList.remove('hidden');
        hdLogin.classList.add('hidden'); hdLogout.classList.remove('hidden');
    } else {
        sbBadge.textContent = 'ผู้ชม (อ่านอย่างเดียว)';
        sbBadge.className = 'px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 font-semibold text-[11px]';
        hdPill.innerHTML = '<i class="fa-solid fa-eye text-amber-600"></i><span>ผู้ชม</span>';
        hdPill.className = 'hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-heading text-xs font-semibold';
        sbLogin.classList.remove('hidden'); sbLogout.classList.add('hidden');
        hdLogin.classList.remove('hidden'); hdLogout.classList.add('hidden');
    }

    if (!silent) {
        if (role === 'ADMIN') showToast('เข้าสู่ระบบสิทธิ์ผู้ดูแลระบบ (Admin) สำเร็จ');
        else if (role === 'EDITOR') showToast('เข้าสู่ระบบสิทธิ์ผู้แก้ไขข้อมูล (Editor) สำเร็จ');
        else showToast('ออกจากระบบแล้ว (กลับสู่โหมดผู้ชม)');
    }
    renderAll();
}

function openLoginModal() {
    document.getElementById('form-login').reset();
    const errEl = document.getElementById('login-error-msg');
    errEl.classList.add('hidden'); errEl.textContent = '';
    openModal('modal-login');
    setTimeout(() => document.getElementById('login-password-input').focus(), 80);
}

function submitLogin(event) {
    event.preventDefault();
    const pwd = document.getElementById('login-password-input').value.trim();
    const errEl = document.getElementById('login-error-msg');
    const btn = document.getElementById('btn-login-submit');
    errEl.classList.add('hidden');
    if (!pwd) return;

    const targetUrl = backendConfig.url || (safeUrl(DEFAULT_BACKEND_URL) ? DEFAULT_BACKEND_URL : '');
    if (!targetUrl) {
        errEl.textContent = 'ยังไม่ได้ใส่ Web App URL ในไฟล์ app.js (บรรทัด DEFAULT_BACKEND_URL)';
        errEl.classList.remove('hidden');
        return;
    }
    btn.disabled = true; btn.textContent = 'กำลังตรวจสอบ...';
    fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'login', password: pwd })
    })
    .then(r => r.json())
    .then(res => {
        btn.disabled = false; btn.textContent = 'ยืนยันเข้าสู่ระบบ';
        if (res && res.ok) { closeModal('modal-login'); applyRole(res.role, pwd); }
        else { errEl.textContent = (res && res.error) || 'รหัสผ่านไม่ถูกต้อง'; errEl.classList.remove('hidden'); }
    })
    .catch(() => {
        btn.disabled = false; btn.textContent = 'ยืนยันเข้าสู่ระบบ';
        errEl.textContent = 'เชื่อมต่อระบบหลังบ้านไม่สำเร็จ กรุณาตรวจสอบ Web App URL';
        errEl.classList.remove('hidden');
    });
}

function logoutRole() { applyRole('VIEWER', ''); }

// ================= DATA & STORAGE =================
function loadData() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.levels && parsed.levels.basic && parsed.levels.early) return alignWithDrive(parsed);
        }
    } catch (e) {}
    return getDefaultData();
}

function saveData(msg = '', isRestore = false) {
    if (!canEdit()) { showToast('ไม่มีสิทธิ์แก้ไขข้อมูล กรุณาเข้าสู่ระบบก่อน'); return; }
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
        if (msg) showToast(msg);
        scheduleCloudPush(isRestore);
    } catch (e) { showToast('บันทึกไม่สำเร็จ กรุณาสำรองข้อมูลเป็นไฟล์'); }
}

const getActiveLevelData = () => appData.levels[currentLevel];

function getStandardStats(std) {
    const rated = std.items.filter(i => Number(i.current) > 0);
    const avg = list => list.reduce((s, v) => s + v, 0) / (list.length || 1);
    const avgCurrent = avg(rated.map(i => Number(i.current)));
    const avgTarget = avg(std.items.map(i => Number(i.target)));
    return {
        avgCurrent: Number(avgCurrent.toFixed(2)),
        avgTarget: Number(avgTarget.toFixed(2)),
        percent: Number((avg(std.items.map(i => Number(i.current))) / 5 * 100).toFixed(1)),
        rated: rated.length,
        level: rated.length ? QUALITY_LEVELS[Math.min(5, Math.max(1, Math.round(avgCurrent)))] : { label: 'ยังไม่ประเมิน', color: 'bg-slate-100 text-slate-600' }
    };
}

function getOverallMetrics() {
    const lv = getActiveLevelData();
    const stdStats = lv.standards.map(s => getStandardStats(s));
    const overallStdAvg = stdStats.reduce((a, b) => a + b.avgCurrent, 0) / stdStats.length;
    const stdPercent = stdStats.reduce((a, b) => a + b.percent, 0) / stdStats.length;
    const totalEv = lv.evidence.length;
    const completedEv = lv.evidence.filter(e => e.status === 'completed').length;
    const evPercent = totalEv ? (completedEv / totalEv) * 100 : 0;
    const totalAct = appData.actionPlan.length;
    const completedAct = appData.actionPlan.filter(a => a.completed).length;
    const actPercent = totalAct ? (completedAct / totalAct) * 100 : 0;
    const overallReadiness = Number(((stdPercent * 0.5) + (evPercent * 0.35) + (actPercent * 0.15)).toFixed(1));
    return { stdStats, overallStdAvg: Number(overallStdAvg.toFixed(2)), totalEv, completedEv, evPercent: Math.round(evPercent), totalAct, completedAct, actPercent: Math.round(actPercent), overallReadiness };
}

// ================= NAVIGATION =================
function switchLevel(levelKey) { currentLevel = levelKey; mediaFilter = 'all'; renderAll(); showToast(`สลับเป็น "${appData.levels[levelKey].name}" แล้ว`); }

function switchTab(tabId) {
    currentTab = tabId;
    document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden'));
    document.getElementById(`view-${tabId}`).classList.remove('hidden');
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('bg-white', 'text-blue-900', 'shadow-md');
        btn.classList.add('text-blue-100', 'hover:bg-white/10', 'hover:text-white');
    });
    const activeBtn = document.getElementById(`nav-${tabId}`);
    activeBtn.classList.remove('text-blue-100', 'hover:bg-white/10', 'hover:text-white');
    activeBtn.classList.add('bg-white', 'text-blue-900', 'shadow-md');
    document.getElementById('page-title').textContent = PAGE_META[tabId].title;
    document.getElementById('page-subtitle').textContent = PAGE_META[tabId].subtitle;
    const sidebar = document.getElementById('sidebar');
    if (!sidebar.classList.contains('-translate-x-full') && window.innerWidth < 1024) toggleMobileSidebar();
    renderAll();
}

function toggleMobileSidebar() {
    document.getElementById('sidebar').classList.toggle('-translate-x-full');
    document.getElementById('sidebar-overlay').classList.toggle('hidden');
}

// ================= RENDERING =================
function renderAll() {
    renderHeaderAndLevelUI();
    renderOverview();
    renderStandards();
    renderEvidenceTable();
    renderActionPlan();
    renderHistoryInputs();
}

function renderHeaderAndLevelUI() {
    const lv = getActiveLevelData();
    document.getElementById('sidebar-school-name').textContent = appData.settings.schoolName;
    document.getElementById('sidebar-academic-year').textContent = appData.settings.academicYear;
    document.getElementById('hero-school-name').textContent = appData.settings.schoolName;
    document.getElementById('hero-academic-year').textContent = appData.settings.academicYear;
    document.getElementById('hero-switch-level-text').textContent = currentLevel === 'basic' ? 'สลับไปดูระดับปฐมวัย' : 'สลับไปดูระดับขั้นพื้นฐาน';
    document.getElementById('header-level-badge').textContent = lv.name;
    document.getElementById('standards-view-heading').textContent = `มาตรฐานและตัวชี้วัด สมศ. (${lv.name})`;
    document.getElementById('print-school-info').textContent = `${appData.settings.schoolName} | ${lv.name} | ${appData.settings.academicYear}`;
    applyLogoToUI(appData.settings.logoUrl || '');

    const btnBasic = document.getElementById('level-btn-basic');
    const btnEarly = document.getElementById('level-btn-early');
    if (currentLevel === 'basic') {
        btnBasic.className = 'py-1.5 px-2 rounded-lg font-heading text-xs font-semibold bg-amber-400 text-blue-950 shadow-xs text-center';
        btnEarly.className = 'py-1.5 px-2 rounded-lg font-heading text-xs font-medium text-blue-200 hover:text-white text-center';
    } else {
        btnEarly.className = 'py-1.5 px-2 rounded-lg font-heading text-xs font-semibold bg-amber-400 text-blue-950 shadow-xs text-center';
        btnBasic.className = 'py-1.5 px-2 rounded-lg font-heading text-xs font-medium text-blue-200 hover:text-white text-center';
    }
}

function applyLogoToUI(logoSrc) {
    [{ img: 'sidebar-logo-img', def: 'sidebar-logo-default' }, { img: 'hero-logo-img', def: 'hero-logo-default' }].forEach(p => {
        const imgEl = document.getElementById(p.img), defEl = document.getElementById(p.def);
        if (!imgEl || !defEl) return;
        if (logoSrc) { imgEl.src = logoSrc; imgEl.classList.remove('hidden'); defEl.classList.add('hidden'); }
        else { imgEl.src = ''; imgEl.classList.add('hidden'); defEl.classList.remove('hidden'); }
    });
    const printImg = document.getElementById('print-logo-img');
    if (printImg) { printImg.src = logoSrc || ''; printImg.classList.toggle('hidden', !logoSrc); }
}

function covers(ref, id) {
    const [from, to] = String(ref || '').split('-').map(x => x.trim());
    if (!to) return from === id;
    const n = x => x.split('.').map(Number);
    const [a, b, c] = [n(from), n(to), n(id)];
    return c[0] === a[0] && c[1] >= a[1] && c[1] <= b[1];
}

const barColor = p => p >= 80 ? 'bg-emerald-500' : p >= 50 ? 'bg-amber-400' : 'bg-rose-500';
const bar = p => `<div class="h-2.5 rounded-full bg-slate-100 overflow-hidden"><div class="h-full rounded-full ${barColor(p)}" style="width:${Math.min(100, p)}%"></div></div>`;

function levelDocProgress(key) {
    const lv = appData.levels[key];
    const standards = lv.standards.map(std => ({
        std,
        items: std.items.map(item => {
            const list = lv.evidence.filter(e => String(e.standard) === String(std.id) && covers(e.indicator, item.id));
            return { item, total: list.length, done: list.filter(e => e.status === 'completed').length };
        })
    }));
    const all = standards.flatMap(x => x.items);
    return { lv, standards, have: all.filter(x => x.done).length, total: all.length };
}

function getLevelSummary(key) {
    const lv = appData.levels[key];
    const stdStats = lv.standards.map(s => getStandardStats(s));
    const avgScore = stdStats.reduce((a, b) => a + b.avgCurrent, 0) / stdStats.length;
    const stdPct = stdStats.reduce((a, b) => a + b.percent, 0) / stdStats.length;
    const doc = levelDocProgress(key);
    const docPct = doc.total ? Math.round((doc.have / doc.total) * 100) : 0;
    const totalEv = lv.evidence.length;
    const doneEv = lv.evidence.filter(e => e.status === 'completed').length;
    const evPct = totalEv ? Math.round((doneEv / totalEv) * 100) : 0;
    const totalAct = appData.actionPlan.length;
    const doneAct = appData.actionPlan.filter(a => a.completed).length;
    const actPct = totalAct ? (doneAct / totalAct) * 100 : 0;
    const readiness = Math.round((stdPct * 0.5) + (evPct * 0.35) + (actPct * 0.15));
    return { lv, avgScore, doc, docPct, totalEv, doneEv, evPct, readiness };
}

function openLevelTab(levelKey, tabId) {
    currentLevel = levelKey; mediaFilter = 'all';
    if (tabId === 'actionplan') sarViewFilter = levelKey;
    switchTab(tabId); window.scrollTo(0, 0);
}

function openIndicator(level, std, id) {
    currentLevel = level; mediaFilter = 'all';
    document.getElementById('filter-standard').value = std;
    document.getElementById('filter-status').value = 'all';
    const lv = appData.levels[level];
    const found = lv.evidence.filter(e => String(e.standard) === String(std) && covers(e.indicator, id));
    document.getElementById('evidence-search').value = found.length && found.every(e => e.indicator === id) ? id : '';
    switchTab('evidence'); window.scrollTo(0, 0);
    if (!found.length && canEdit()) openEvidenceModal(null, String(std), String(id));
}

function renderOverview() {
    const lv = getActiveLevelData(), m = getOverallMetrics();
    lv.standards.forEach((std, idx) => {
        const n = idx + 1, st = m.stdStats[idx];
        document.getElementById(`kpi-std${n}-name`).textContent = std.title.replace(/^มาตรฐานที่ \d+:\s*/, '');
        document.getElementById(`kpi-std${n}-pct`).textContent = `${st.percent}%`;
        document.getElementById(`kpi-std${n}-level`).textContent = st.level.label;
        document.getElementById(`kpi-std${n}-bar`).style.width = `${st.percent}%`;
        document.getElementById(`kpi-std${n}-sub`).textContent = `คะแนนเฉลี่ย ${st.avgCurrent.toFixed(2)} / ${st.avgTarget.toFixed(2)}`;
    });
    document.getElementById('kpi-overall-pct').textContent = `${m.overallReadiness}%`;
    document.getElementById('kpi-overall-bar').style.width = `${m.overallReadiness}%`;
    document.getElementById('kpi-evidence-summary').textContent = `หลักฐานคลาวด์ครบ ${m.completedEv} / ${m.totalEv} รายการ`;

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const target = new Date(appData.settings.targetDate); target.setHours(0, 0, 0, 0);
    const diffDays = Math.ceil((target - today) / 86400000);
    const dateSet = !!appData.settings.targetDate;
    const cd = document.getElementById('kpi-countdown-days');
    cd.parentElement.firstChild.textContent = dateSet && diffDays < 0 ? 'ผ่านมาแล้ว ' : 'อีก ';
    cd.textContent = dateSet ? Math.abs(diffDays) : '--';
    document.getElementById('kpi-target-date-label').textContent = dateSet ? `ประเมิน: ${formatThaiDate(appData.settings.targetDate)}` : 'ยังไม่กำหนดวันประเมิน';

    const levels = ['early', 'basic'].map(k => [k, levelDocProgress(k)]);
    document.getElementById('doc-progress').innerHTML = levels.map(([key, p]) => {
        const pct = p.total ? Math.round(p.have / p.total * 100) : 0;
        return `<div class="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
            <div><div class="flex justify-between gap-2 items-baseline"><h4 class="font-heading font-semibold">${p.lv.name}</h4><span class="font-heading text-2xl font-bold">${pct}%</span></div>${bar(pct)}<p class="text-sm text-slate-500 mt-1">มีเอกสาร ${p.have} จาก ${p.total} ตัวชี้วัด</p></div>
            ${p.standards.map(({ std, items }) => {
                const done = items.filter(x => x.done).length, open = `${key}-${std.id}`;
                return `<details ${openStandards.has(open) ? 'open' : ''} ontoggle="openStandards[this.open ? 'add' : 'delete']('${open}')">
                    <summary class="cursor-pointer"><div class="inline-flex w-[calc(100%-1.5rem)] justify-between gap-3 text-sm mb-1"><span class="font-medium">${std.title}</span><span>${done}/${items.length}</span></div>${bar(items.length ? done / items.length * 100 : 0)}</summary>
                    <div class="mt-2 space-y-1">${items.map(x => `<button onclick="openIndicator('${key}','${std.id}','${x.item.id}')" class="w-full flex items-start justify-between gap-3 text-left text-sm px-3 py-2 rounded-xl border hover:border-blue-400 hover:bg-blue-50"><span>${x.item.name}</span><span class="whitespace-nowrap text-xs px-2 py-0.5 rounded-full ${x.done ? 'bg-emerald-100 text-emerald-800' : x.total ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'}">${x.done ? `✓ ครบ ${x.done}` : x.total ? '… รออัปโหลด' : '+ ยังไม่มี'}</span></button>`).join('')}</div>
                </details>`;
            }).join('')}
        </div>`;
    }).join('');

    const items = lv.standards.flatMap(s => s.items);
    const pctOf = i => Math.min(100, Math.round(Number(i.current) / (Number(i.target) || 5) * 100));
    const rated = items.filter(i => Number(i.current) > 0);
    const average = rated.length ? Math.round(rated.reduce((n, i) => n + pctOf(i), 0) / rated.length) : null;
    document.getElementById('target-progress').innerHTML = `
        <div class="flex flex-wrap justify-between gap-3 mb-3">
            <div><h3 class="font-heading font-semibold text-lg">ความก้าวหน้าตามค่าเป้าหมาย</h3><p class="text-sm text-slate-500">${lv.name} · ประเมินแล้ว ${rated.length} จาก ${items.length} ตัวชี้วัด</p></div>
            <div class="text-right"><p class="font-heading text-3xl font-bold">${average === null ? '--' : average + '%'}</p><p class="text-xs text-slate-500">เฉลี่ยเฉพาะที่ประเมินแล้ว</p></div>
        </div>
        <div class="space-y-3">${items.map(i => `<div><div class="flex justify-between gap-3 text-sm mb-1"><span>${i.name}</span><span class="whitespace-nowrap font-medium">${Number(i.current) ? pctOf(i) + '%' : 'ยังไม่ประเมิน'}</span></div>${bar(Number(i.current) ? pctOf(i) : 0)}</div>`).join('')}</div>
        <button onclick="switchTab('standards'); window.scrollTo(0, 0)" class="assessor-hide no-print mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white font-heading text-sm">บันทึกผลประเมิน / เป้าหมาย</button>`;

    renderQAOverviewHub();
    renderCloudFolderList();
    renderStandardsChart();
    renderTrendChart();
    renderSummaryDoughnutChart();
    renderEvidenceMediaList();
}

function renderQAOverviewHub() {
    const early = getLevelSummary('early'), basic = getLevelSummary('basic');
    const mkCards = (list, btn1Label, btn1Tab, btn2Label, btn2Tab, isExt) => list.map(c => `
        <div class="rounded-xl p-4 border ${currentLevel === c.key ? 'ring-2 ring-blue-500/30 border-blue-300' : 'border-slate-200'} flex flex-col justify-between gap-3">
            <div>
                <div class="flex items-center justify-between gap-2 mb-2">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-heading font-semibold ${c.accent}"><i class="fa-solid ${c.icon}"></i>${c.title}</span>
                    <span class="font-heading text-sm font-bold text-slate-700">${isExt ? `พร้อม ${c.data.readiness}%` : `${c.data.avgScore.toFixed(2)}/5`}</span>
                </div>
                <p class="text-xs text-slate-500 mb-2">${isExt ? `หลักฐานครบ ${c.data.doneEv}/${c.data.totalEv} รายการ (${c.data.evPct}%)` : `เอกสารครบ ${c.data.doc.have}/${c.data.doc.total} ตัวชี้วัด (${c.data.docPct}%)`}</p>
                ${bar(isExt ? c.data.evPct : c.data.docPct)}
            </div>
            <div class="flex gap-1.5 pt-1 no-print">
                <button onclick="openLevelTab('${c.key}','${btn1Tab}')" class="${isExt ? 'assessor-hide ' : ''}flex-1 px-2.5 py-1.5 rounded-lg ${isExt ? 'bg-emerald-600' : 'bg-blue-600'} text-white font-heading text-xs">${btn1Label}</button>
                <button onclick="openLevelTab('${c.key}','${btn2Tab}')" class="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-heading text-xs">${btn2Label}</button>
            </div>
        </div>`).join('');

    document.getElementById('qa-overview-hub').innerHTML = `
        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
            <div class="flex items-center justify-between pb-3 border-b"><h3 class="font-heading font-semibold text-base">การประกันคุณภาพภายใน (SAR)</h3><span class="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-heading text-[11px] font-semibold">IQA • SAR</span></div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${mkCards([
                { key: 'early', title: 'SAR ปฐมวัย', icon: 'fa-child-reaching', data: early, accent: 'bg-sky-50 text-sky-700 border-sky-200' },
                { key: 'basic', title: 'SAR ประถมศึกษา', icon: 'fa-book-open-reader', data: basic, accent: 'bg-blue-50 text-blue-700 border-blue-200' }
            ], 'เปิด SAR', 'actionplan', 'ตัวชี้วัด', 'standards', false)}</div>
        </div>
        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs space-y-4">
            <div class="flex items-center justify-between pb-3 border-b"><h3 class="font-heading font-semibold text-base">การประกันคุณภาพภายนอก (สมศ.)</h3><span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-heading text-[11px] font-semibold">EQA • สมศ.</span></div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${mkCards([
                { key: 'early', title: 'สมศ.ปฐมวัย', icon: 'fa-medal', data: early, accent: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                { key: 'basic', title: 'สมศ.ประถมศึกษา', icon: 'fa-award', data: basic, accent: 'bg-violet-50 text-violet-700 border-violet-200' }
            ], 'แนบหลักฐาน', 'standards', 'คลังหลักฐาน', 'evidence', true)}</div>
        </div>`;
}

function renderCloudFolderList() {
    const basicEv = appData.levels.basic.evidence, earlyEv = appData.levels.early.evidence;
    const row = (level, list, std, name, iconColor) => {
        const ev = list.filter(e => String(e.standard) === std);
        return { name, iconColor, done: ev.filter(e => e.status === 'completed').length, total: ev.length, url: DRIVE_LINKS[level][std] };
    };
    const folders = [
        row('basic', basicEv, '1', 'ประถมศึกษา · มาตรฐานที่ 1 ผลลัพธ์ของการเรียนรู้', 'text-blue-600'),
        row('basic', basicEv, '2', 'ประถมศึกษา · มาตรฐานที่ 2 การบริหารจัดการศึกษา', 'text-emerald-600'),
        row('basic', basicEv, '3', 'ประถมศึกษา · มาตรฐานที่ 3', 'text-orange-500'),
        row('early', earlyEv, '1', 'ปฐมวัย · มาตรฐานที่ 1', 'text-blue-600'),
        row('early', earlyEv, '2', 'ปฐมวัย · มาตรฐานที่ 2', 'text-emerald-600'),
        row('early', earlyEv, '3', 'ปฐมวัย · มาตรฐานที่ 3', 'text-orange-500')
    ];
    document.getElementById('cloud-folder-list').innerHTML = folders.map(f => {
        const pct = f.total ? Math.round((f.done / f.total) * 100) : 0;
        return `<div class="px-4 py-3 grid grid-cols-12 items-center gap-2">
            <div class="col-span-7 sm:col-span-6 flex items-center gap-3 min-w-0"><i class="fa-solid fa-folder text-lg ${f.iconColor}"></i><span class="truncate">${f.name}</span></div>
            <div class="col-span-3 hidden sm:flex items-center gap-2"><div class="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden"><div class="bg-emerald-500 h-full" style="width:${pct}%"></div></div><span class="text-xs">${f.done}/${f.total}</span></div>
            <div class="col-span-5 sm:col-span-3 text-right no-print"><a href="${f.url}" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-600 hover:text-white text-xs font-heading">เปิด Drive</a></div>
        </div>`;
    }).join('');
}

// ================= CHARTS =================
function setChartType(type) { chartType = type; renderStandardsChart(); }

function renderStandardsChart() {
    if (!window.Chart) return;
    const ctx = document.getElementById('standardsChart'); if (!ctx) return;
    const lv = getActiveLevelData(), isRadar = chartType === 'radar';
    if (standardsChartInstance) standardsChartInstance.destroy();
    standardsChartInstance = new Chart(ctx, {
        type: chartType,
        data: {
            labels: lv.standards.map(s => s.shortTitle),
            datasets: [
                { label: 'ผลประเมินปัจจุบัน', data: lv.standards.map(s => getStandardStats(s).avgCurrent), backgroundColor: isRadar ? 'rgba(37,99,235,0.22)' : ['#3b82f6','#10b981','#f59e0b'], borderColor: isRadar ? '#2563eb' : ['#2563eb','#059669','#d97706'], borderWidth: 2, borderRadius: isRadar ? 0 : 10 },
                { label: 'ค่าเป้าหมาย', data: lv.standards.map(s => getStandardStats(s).avgTarget), backgroundColor: 'rgba(148,163,184,0.28)', borderColor: '#94a3b8', borderWidth: 2, borderRadius: isRadar ? 0 : 10 }
            ]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: isRadar ? { r: { min: 0, max: 5 } } : { y: { min: 0, max: 5 } } }
    });
}

function getHistory() {
    const lv = getActiveLevelData();
    if (!lv.history) lv.history = { '2566': [null, null, null], '2567': [null, null, null] };
    return lv.history;
}

function renderHistoryInputs() {
    const h = getHistory();
    document.getElementById('history-inputs').innerHTML = ['2566', '2567'].map(y => `
        <div class="flex items-center gap-2 text-xs"><span class="w-20">ปี ${y}</span>
        ${[0, 1, 2].map(i => `<input type="number" min="1" max="5" step="0.01" value="${escapeHtml(h[y][i] ?? '')}" placeholder="มฐ.${i+1}" onchange="setHistory('${y}',${i},this.value)" class="w-20 px-2 py-1 rounded-lg border">`).join('')}
        </div>`).join('');
}

function setHistory(year, idx, value) {
    if (!canEdit()) return;
    const n = parseFloat(value);
    getHistory()[year][idx] = n >= 1 && n <= 5 ? n : null;
    saveData('บันทึกคะแนนย้อนหลังแล้ว'); renderHistoryInputs(); renderTrendChart();
}

function renderTrendChart() {
    if (!window.Chart) return;
    const ctx = document.getElementById('trendChart'); if (!ctx) return;
    const m = getOverallMetrics(), h = getHistory();
    const series = i => [h['2566'][i], h['2567'][i], m.stdStats[i].rated ? m.stdStats[i].avgCurrent : null];
    if (trendChartInstance) trendChartInstance.destroy();
    trendChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['ปี 2566', 'ปี 2567', 'ปี 2568'],
            datasets: [
                { label: 'มฐ.1', data: series(0), borderColor: '#3b82f6', tension: 0.35 },
                { label: 'มฐ.2', data: series(1), borderColor: '#10b981', tension: 0.35 },
                { label: 'มฐ.3', data: series(2), borderColor: '#f59e0b', tension: 0.35 }
            ]
        },
        options: { responsive: true, maintainAspectRatio: false, scales: { y: { min: 1, max: 5 } } }
    });
}

function renderSummaryDoughnutChart() {
    if (!window.Chart) return;
    const ctx = document.getElementById('summaryDoughnutChart'); if (!ctx) return;
    const vals = getOverallMetrics().stdStats.map(s => s.percent);
    if (summaryDoughnutChartInstance) summaryDoughnutChartInstance.destroy();
    summaryDoughnutChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: { labels: ['มฐ.1', 'มฐ.2', 'มฐ.3'], datasets: [{ data: vals, backgroundColor: ['#3b82f6','#10b981','#f59e0b'], borderWidth: 3 }] },
        options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { display: false } } }
    });
    document.getElementById('summary-doughnut-legend').innerHTML = [
        { label: 'มฐ.1', pct: vals[0], cls: 'bg-blue-50 text-blue-700' },
        { label: 'มฐ.2', pct: vals[1], cls: 'bg-emerald-50 text-emerald-700' },
        { label: 'มฐ.3', pct: vals[2], cls: 'bg-amber-50 text-amber-700' }
    ].map(it => `<div class="rounded-xl px-2 py-2 text-center ${it.cls}"><span class="block font-heading text-sm font-bold">${it.pct}%</span><span class="text-[11px]">${it.label}</span></div>`).join('');
}

function renderEvidenceMediaList() {
    const ev = getActiveLevelData().evidence;
    const items = [
        { key: 'pdf', title: 'ไฟล์เอกสาร (PDF)', icon: 'fa-file-pdf', bg: 'bg-rose-50 text-rose-600', count: ev.filter(e => e.media === 'pdf').length },
        { key: 'image', title: 'รูปภาพกิจกรรม', icon: 'fa-images', bg: 'bg-sky-50 text-sky-600', count: ev.filter(e => e.media === 'image').length },
        { key: 'video', title: 'คลิปวิดีโอ', icon: 'fa-video', bg: 'bg-purple-50 text-purple-600', count: ev.filter(e => e.media === 'video').length },
        { key: 'doc', title: 'เอกสาร / อื่นๆ', icon: 'fa-globe', bg: 'bg-indigo-50 text-indigo-600', count: ev.filter(e => e.media === 'doc' || !MEDIA_MAP[e.media]).length }
    ];
    document.getElementById('evidence-media-list').innerHTML = items.map(it => `
        <button onclick="jumpToEvidenceMedia('${it.key}')" class="flex items-center justify-between gap-3 p-3.5 rounded-2xl border hover:border-blue-400 text-left">
            <div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl ${it.bg} flex items-center justify-center"><i class="fa-solid ${it.icon}"></i></div><p class="font-heading font-semibold text-sm">${it.title}</p></div>
            <span class="font-heading text-lg font-bold">${it.count}</span>
        </button>`).join('');
}
function jumpToEvidenceMedia(type) { mediaFilter = type; switchTab('evidence'); }

// ================= STANDARDS =================
function renderStandards() {
    const lv = getActiveLevelData(), m = getOverallMetrics();
    document.getElementById('standards-total-avg').textContent = m.overallStdAvg.toFixed(2);
    const stdColors = ['bg-blue-600', 'bg-emerald-600', 'bg-amber-500'];
    document.getElementById('standards-container').innerHTML = lv.standards.map((std, sIdx) => {
        const stats = getStandardStats(std);
        return `<div class="bg-white rounded-2xl border overflow-hidden print-break-inside">
            <div class="bg-slate-50 px-5 py-4 border-b flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-center gap-3"><span class="w-9 h-9 rounded-xl ${stdColors[sIdx]} text-white font-heading font-bold text-sm flex items-center justify-center">${std.id}</span><div><h4 class="font-heading font-semibold">${std.title}</h4><p class="text-xs text-slate-500">ร้อยละความสำเร็จ: ${stats.percent}%</p></div></div>
                <span class="text-xs font-heading font-semibold px-3 py-1 rounded-full ${stats.level.color}">${stats.level.label} (${stats.avgCurrent.toFixed(2)})</span>
            </div>
            <div class="divide-y divide-slate-100">${std.items.map((item, iIdx) => `
                <div class="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div class="flex-1"><p class="text-sm font-medium">${item.name}</p></div>
                    <div class="flex flex-wrap items-center gap-3 shrink-0">
                        ${isAssessorMode ? `<span class="px-3 py-1.5 rounded-xl text-xs font-heading font-semibold ${QUALITY_LEVELS[item.current]?.color || 'bg-slate-100 text-slate-600'}">${item.current ? `ระดับ ${item.current}` : 'ยังไม่ประเมิน'}</span>` : `
                            <div class="inline-flex bg-slate-100 p-1 rounded-xl gap-1">${[1,2,3,4,5].map(v => `<button onclick="updateStandardScore(${sIdx},${iIdx},'current',${v})" class="w-8 h-8 rounded-lg text-xs font-heading font-semibold ${item.current === v ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-white'}">${v}</button>`).join('')}</div>
                            <button onclick="openEvidenceModalForIndicator('${std.id}','${item.id}')" class="assessor-hide no-print px-3 py-2 rounded-xl bg-blue-600 text-white font-heading text-xs">แนบหลักฐาน</button>
                        `}
                    </div>
                </div>`).join('')}
            </div>
        </div>`;
    }).join('');
}

function updateStandardScore(stdIdx, itemIdx, field, value) {
    if (!canEdit()) return;
    getActiveLevelData().standards[stdIdx].items[itemIdx][field] = value;
    saveData('อัปเดตคะแนนประเมินตนเองแล้ว'); renderStandards(); renderOverview();
}

// ================= EVIDENCE =================
function setMediaFilter(type) { mediaFilter = type; renderEvidenceTable(); }
function hasAttachedFile(e) { return Boolean(e && (e.fileData || sessionFileUrls[e.id])); }

function getEvidenceOpenControls(e, levelKey) {
    const url = safeUrl(e.driveUrl), hasFile = hasAttachedFile(e);
    if (!url && !hasFile) return '<span class="text-xs text-slate-400">ไม่มีลิงก์</span>';
    const lvArg = levelKey ? `, '${levelKey}'` : '', parts = [];
    if (hasFile) parts.push(`<button type="button" onclick="openAttachedFile(${Number(e.id)}${lvArg})" class="text-emerald-700 hover:underline text-xs font-medium">เปิดไฟล์แนบ</button>`);
    if (url) parts.push(`<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:underline text-xs font-medium">เปิดลิงก์</a>`);
    return `<div class="inline-flex flex-wrap gap-2">${parts.join('')}</div>`;
}

function openAttachedFile(id, levelKey) {
    const lv = levelKey ? appData.levels[levelKey] : getActiveLevelData();
    const e = lv && lv.evidence.find(x => x.id === id);
    if (!e) return;
    if (sessionFileUrls[id]) { window.open(sessionFileUrls[id], '_blank', 'noopener,noreferrer'); return; }
    if (e.fileData && e.fileData.startsWith('data:')) {
        const [meta, b64] = e.fileData.split(',');
        const mime = (meta.match(/data:([^;]+);base64/) || [])[1] || 'application/octet-stream';
        const bin = atob(b64), bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const blobUrl = URL.createObjectURL(new Blob([bytes], { type: mime }));
        window.open(blobUrl, '_blank', 'noopener,noreferrer');
    }
}

function renderEvidenceTable() {
    const all = getActiveLevelData().evidence;
    const typeOf = e => MEDIA_MAP[e.media] ? e.media : 'doc';
    ['all', 'pdf', 'image', 'video', 'doc'].forEach(k => {
        document.getElementById(`count-media-${k}`).textContent = `${all.filter(e => k === 'all' || typeOf(e) === k).length} รายการ`;
        const pill = document.getElementById(`pill-media-${k}`);
        pill.classList.toggle('ring-2', mediaFilter === k); pill.classList.toggle('ring-blue-500', mediaFilter === k);
    });
    const q = document.getElementById('evidence-search').value.trim().toLowerCase();
    const std = document.getElementById('filter-standard').value;
    const st = document.getElementById('filter-status').value;
    const rows = all.filter(e => (mediaFilter === 'all' || typeOf(e) === mediaFilter) && (std === 'all' || String(e.standard) === std) && (st === 'all' || e.status === st) && (/^\d+\.\d+$/.test(q) ? covers(e.indicator, q) : [e.title, e.indicator, e.owner, e.note].join(' ').toLowerCase().includes(q)));
    document.getElementById('evidence-empty-state').classList.toggle('hidden', rows.length > 0);
    document.getElementById('evidence-table-body').innerHTML = rows.map(e => {
        const media = MEDIA_MAP[typeOf(e)], status = STATUS_MAP[e.status] || STATUS_MAP.not_started;
        return `<tr class="hover:bg-slate-50">
            <td class="py-3 px-4"><p class="font-medium">${escapeHtml(e.title)}</p><p class="text-xs text-slate-400">${escapeHtml(e.note)}</p></td>
            <td class="py-3 px-4"><span class="px-2 py-1 rounded-lg border text-xs ${media.badge}">${media.label}</span></td>
            <td class="py-3 px-4 text-xs">มฐ.${escapeHtml(e.standard)} / ${escapeHtml(e.indicator || '-')}</td>
            <td class="py-3 px-4 text-xs">${escapeHtml(e.owner)}</td>
            <td class="py-3 px-4"><button ${isAssessorMode ? 'disabled' : ''} onclick="cycleEvidenceStatus(${Number(e.id)})" class="px-2.5 py-1 rounded-full border text-xs ${status.badge}">${status.label}</button></td>
            <td class="py-3 px-4 text-center no-print">${getEvidenceOpenControls(e)}</td>
            <td class="py-3 px-4 text-right whitespace-nowrap no-print assessor-hide">
                <button onclick="openEvidenceModal(${Number(e.id)})" class="p-2 text-slate-500 hover:text-blue-600"><i class="fa-solid fa-pen"></i></button>
                <button onclick="deleteEvidence(${Number(e.id)})" class="p-2 text-slate-500 hover:text-rose-600"><i class="fa-solid fa-trash"></i></button>
            </td></tr>`;
    }).join('');
}

function cycleEvidenceStatus(id) {
    if (!canEdit()) return;
    const e = getActiveLevelData().evidence.find(x => x.id === id);
    e.status = (STATUS_MAP[e.status] || STATUS_MAP.not_started).next;
    saveData('อัปเดตสถานะหลักฐานแล้ว'); renderAll();
}

function onEvidenceStandardChange() {
    const std = document.getElementById('ev-standard').value, input = document.getElementById('ev-indicator');
    if (!input.value.startsWith(std + '.')) input.value = std + '.1';
}

function handleEvidenceFileUpload(event) {
    const file = event.target.files && event.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
        pendingEvidenceFile = { name: file.name, dataUrl: file.size <= 1500000 ? ev.target.result : '', objectUrl: file.size > 1500000 ? URL.createObjectURL(file) : '' };
        document.getElementById('ev-file-name').textContent = file.name;
        document.getElementById('ev-file-clear').classList.remove('hidden');
    };
    reader.readAsDataURL(file);
}

function clearEvidenceFile() {
    pendingEvidenceFile = null;
    document.getElementById('ev-file').value = '';
    document.getElementById('ev-file-name').textContent = 'ยังไม่ได้เลือกไฟล์';
    document.getElementById('ev-file-clear').classList.add('hidden');
}

function openEvidenceModal(id, presetStd, presetInd) {
    if (!canEdit()) return;
    const e = id ? (getActiveLevelData().evidence.find(x => x.id === id) || {}) : {};
    document.getElementById('form-evidence').reset();
    const stdVal = e.standard || presetStd || '1';
    const fields = { id: e.id || '', title: e.title, standard: stdVal, indicator: e.indicator || presetInd || (stdVal + '.1'), media: e.media || 'pdf', owner: e.owner, status: e.status || 'not_started', 'drive-url': e.driveUrl, note: e.note };
    Object.entries(fields).forEach(([k, v]) => document.getElementById('ev-' + k).value = v || '');
    clearEvidenceFile();
    openModal('modal-evidence');
}
function openEvidenceModalForIndicator(stdId, indId) { openEvidenceModal(null, String(stdId), String(indId)); }
function openEvidenceModalForLevelIndicator(levelKey, stdId, indId) { if (!canEdit()) return; currentLevel = levelKey; openEvidenceModalForIndicator(stdId, indId); }

function saveEvidence(event) {
    event.preventDefault(); if (!canEdit()) return;
    const val = k => document.getElementById('ev-' + k).value.trim();
    const rawUrl = val('drive-url');
    if (rawUrl && !safeUrl(rawUrl)) return showToast('ลิงก์ต้องขึ้นต้นด้วย https://');
    const list = getActiveLevelData().evidence, id = Number(val('id')) || Date.now();
    const item = { id, title: val('title'), standard: val('standard'), indicator: val('indicator'), media: val('media'), owner: val('owner'), status: val('status'), driveUrl: rawUrl, note: val('note'), fileName: pendingEvidenceFile?.name || '', fileData: pendingEvidenceFile?.dataUrl || '' };
    if (pendingEvidenceFile?.objectUrl) sessionFileUrls[id] = pendingEvidenceFile.objectUrl;
    const at = list.findIndex(x => x.id === id);
    if (at >= 0) list[at] = item; else list.push(item);
    saveData('บันทึกหลักฐานแล้ว'); closeModal('modal-evidence'); renderAll();
}

function deleteEvidence(id) {
    if (!canEdit()) return;
    openConfirmModal('ลบหลักฐาน', 'ยืนยันการลบรายการนี้?', () => {
        getActiveLevelData().evidence = getActiveLevelData().evidence.filter(x => x.id !== id);
        saveData('ลบรายการแล้ว'); renderAll();
    });
}

// ================= SAR & ACTION PLAN =================
function setSarViewFilter(k) { sarViewFilter = k; if (k === 'early' || k === 'basic') currentLevel = k; renderAll(); }
function updateSarSummary(levelKey, sIdx, iIdx, val) { if (!canEdit()) return; appData.levels[levelKey].standards[sIdx].items[iIdx].sarSummary = val.trim(); saveData('บันทึกสรุปผล SAR แล้ว'); }

function renderActionPlan() {
    const container = document.getElementById('sar-levels-container');
    ['early', 'basic', 'both'].forEach(k => {
        const b = document.getElementById(`sar-tab-${k}`);
        if (b) b.className = sarViewFilter === k ? 'px-3 py-1.5 rounded-lg font-heading text-xs font-semibold bg-blue-600 text-white' : 'px-3 py-1.5 rounded-lg font-heading text-xs text-slate-600';
    });
    const keys = sarViewFilter === 'both' ? ['early', 'basic'] : [sarViewFilter];
    container.innerHTML = keys.map(key => {
        const lv = appData.levels[key], sum = getLevelSummary(key);
        return `<div class="rounded-2xl border overflow-hidden">
            <div class="bg-blue-800 text-white p-4 flex justify-between items-center"><h4 class="font-heading font-bold">SAR ${lv.name}</h4><span class="font-heading font-bold">${sum.avgScore.toFixed(2)} / 5.00</span></div>
            <div class="p-4 space-y-3 bg-slate-50">${lv.standards.map((std, sIdx) => `
                <div class="bg-white rounded-xl border p-4 space-y-2">
                    <h5 class="font-heading font-semibold text-sm">${std.title}</h5>
                    ${std.items.map((it, iIdx) => `<div class="pt-2 border-t text-xs space-y-1">
                        <p class="font-medium text-slate-800">${it.name} (คะแนน: ${it.current || '-'}/5)</p>
                        ${isAssessorMode ? `<p class="text-slate-600 bg-slate-50 p-2 rounded">${escapeHtml(it.sarSummary || 'ยังไม่ได้บันทึกสรุปผล')}</p>` : `<textarea rows="2" onchange="updateSarSummary('${key}',${sIdx},${iIdx},this.value)" placeholder="สรุปผล SAR..." class="w-full p-2 border rounded-lg">${escapeHtml(it.sarSummary || '')}</textarea>`}
                    </div>`).join('')}
                </div>`).join('')}
            </div>
        </div>`;
    }).join('');

    const list = appData.actionPlan, done = list.filter(a => a.completed).length, pct = list.length ? Math.round(done / list.length * 100) : 0;
    document.getElementById('actionplan-percent-text').textContent = `${pct}% (${done}/${list.length} ขั้นตอน)`;
    document.getElementById('actionplan-progress-bar').style.width = pct + '%';
    document.getElementById('actionplan-list').innerHTML = list.map((a, i) => `
        <div class="bg-white rounded-2xl p-4 border flex items-start gap-3">
            <input type="checkbox" ${a.completed ? 'checked' : ''} ${isAssessorMode ? 'disabled' : ''} onchange="toggleAction(${Number(a.id)})" class="mt-1 w-5 h-5">
            <div class="flex-1"><p class="font-heading font-medium ${a.completed ? 'line-through text-slate-400' : ''}">${i+1}. ${escapeHtml(a.title)}</p><p class="text-sm text-slate-500">${escapeHtml(a.desc)}</p><p class="text-xs text-slate-400">${escapeHtml(a.period)} · ${escapeHtml(a.owner)}</p></div>
            <button onclick="deleteAction(${Number(a.id)})" class="assessor-hide no-print p-2 text-slate-400 hover:text-rose-600"><i class="fa-solid fa-trash"></i></button>
        </div>`).join('');
}

function toggleAction(id) { if (!canEdit()) return; const a = appData.actionPlan.find(x => x.id === id); a.completed = !a.completed; saveData('อัปเดตแผนปฏิบัติการแล้ว'); renderAll(); }
function openActionModal() { if (!canEdit()) return; document.getElementById('form-action').reset(); openModal('modal-action'); }
function saveActionStep(e) { e.preventDefault(); if (!canEdit()) return; const val = k => document.getElementById('act-' + k).value.trim(); appData.actionPlan.push({ id: Date.now(), title: val('title'), period: val('period'), owner: val('owner'), desc: val('desc'), completed: false }); saveData('เพิ่มขั้นตอนแล้ว'); closeModal('modal-action'); renderAll(); }
function deleteAction(id) { if (!canEdit()) return; openConfirmModal('ลบขั้นตอน', 'ยืนยันการลบขั้นตอน?', () => { appData.actionPlan = appData.actionPlan.filter(x => x.id !== id); saveData('ลบขั้นตอนแล้ว'); renderAll(); }); }

// ================= SETTINGS, BACKUP, CSV =================
function updateSettingsLogoPreview(src) {
    const img = document.getElementById('preview-logo-img'), def = document.getElementById('preview-logo-default');
    if (src) { img.src = src; img.classList.remove('hidden'); def.classList.add('hidden'); } else { img.src = ''; img.classList.add('hidden'); def.classList.remove('hidden'); }
}
function handleLogoFileUpload(event) {
    const file = event.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = e => { pendingLogoData = e.target.result; updateSettingsLogoPreview(pendingLogoData); };
    reader.readAsDataURL(file);
}
function handleLogoUrlInput() { pendingLogoData = document.getElementById('input-logo-url').value.trim(); updateSettingsLogoPreview(pendingLogoData); }
function clearLogoPreview() { pendingLogoData = ''; document.getElementById('input-logo-url').value = ''; updateSettingsLogoPreview(''); }

function openSettingsModal() {
    if (!canEdit()) return;
    document.getElementById('input-school-name').value = appData.settings.schoolName;
    document.getElementById('input-academic-year').value = appData.settings.academicYear;
    document.getElementById('input-target-date').value = appData.settings.targetDate;
    pendingLogoData = appData.settings.logoUrl || '';
    updateSettingsLogoPreview(pendingLogoData);
    openModal('modal-settings');
}
function saveSettings(e) {
    e.preventDefault(); if (!canEdit()) return;
    appData.settings.schoolName = document.getElementById('input-school-name').value.trim();
    appData.settings.academicYear = document.getElementById('input-academic-year').value.trim();
    appData.settings.targetDate = document.getElementById('input-target-date').value;
    appData.settings.logoUrl = pendingLogoData;
    saveData('บันทึกข้อมูลสถานศึกษาแล้ว'); closeModal('modal-settings'); renderAll();
}

function backupData() {
    if (!isAdmin()) return showToast('การสำรองข้อมูลสำหรับ Admin เท่านั้น');
    const url = URL.createObjectURL(new Blob([JSON.stringify(appData, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `sar-backup-${new Date().toISOString().slice(0,10)}.json`; a.click();
}
function restoreData(event) {
    if (!isAdmin()) { event.target.value = ''; return showToast('การกู้คืนข้อมูลสำหรับ Admin เท่านั้น'); }
    const file = event.target.files[0]; event.target.value = ''; if (!file) return;
    file.text().then(t => {
        const d = JSON.parse(t);
        if (!d || !d.levels) throw new Error();
        openConfirmModal('กู้คืนข้อมูล', 'ข้อมูลปัจจุบันจะถูกแทนที่ ยืนยันหรือไม่?', () => { appData = alignWithDrive(d); saveData('กู้คืนข้อมูลแล้ว', true); renderAll(); });
    }).catch(() => showToast('ไฟล์สำรองไม่ถูกต้อง'));
}
function openResetModal() {
    if (!isAdmin()) return showToast('การรีเซ็ตข้อมูลสำหรับ Admin เท่านั้น');
    openConfirmModal('รีเซ็ตข้อมูลทั้งหมด', 'ล้างข้อมูลทั้งหมดกลับเป็นค่าเริ่มต้น?', () => { localStorage.removeItem(STORAGE_KEY); appData = getDefaultData(); saveData('รีเซ็ตข้อมูลแล้ว', true); renderAll(); });
}
function exportEvidenceCSV() {
    const lv = getActiveLevelData();
    const rows = [['ระดับ', 'มาตรฐาน', 'ตัวชี้วัด', 'ชื่อหลักฐาน', 'ผู้รับผิดชอบ', 'สถานะ', 'ลิงก์'], ...lv.evidence.map(e => [lv.name, e.standard, e.indicator, e.title, e.owner, (STATUS_MAP[e.status]||{}).label || '', e.driveUrl || ''])];
    const csv = '\uFEFF' + rows.map(r => r.map(c => `"${String(c||'').replace(/"/g,'""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a'); a.href = url; a.download = `SAR_${currentLevel}.csv`; a.click();
}

// ================= BACKEND SYNC =================
let backendConfig = loadBackendConfig();
function loadBackendConfig() {
    try {
        const raw = localStorage.getItem(BACKEND_STORAGE_KEY);
        if (raw) { const p = JSON.parse(raw); return { url: p.url || (safeUrl(DEFAULT_BACKEND_URL) ? DEFAULT_BACKEND_URL : ''), apiKey: p.apiKey || '', autoSync: p.autoSync !== false }; }
    } catch (e) {}
    return { url: safeUrl(DEFAULT_BACKEND_URL) ? DEFAULT_BACKEND_URL : '', apiKey: '', autoSync: true };
}
function setSyncStatus(state, text) {
    const dot = document.getElementById('sync-status-dot'), label = document.getElementById('sync-status-text'), badge = document.getElementById('sidebar-backend-badge');
    if (!dot || !label) return;
    if (!backendConfig.url) { label.textContent = text || 'บันทึกอัตโนมัติ'; if (badge) badge.textContent = 'ในเครื่อง'; return; }
    label.textContent = text || (state === 'syncing' ? 'กำลังซิงค์...' : state === 'error' ? 'ซิงค์ไม่สำเร็จ' : 'ซิงค์ Google Sheets แล้ว');
    if (badge) badge.textContent = state === 'error' ? 'ขัดข้อง' : 'เชื่อมต่อแล้ว';
}
function openBackendModal() {
    if (!isAdmin()) return showToast('การเชื่อมต่อ Google Sheets สำหรับ Admin เท่านั้น');
    document.getElementById('backend-url').value = backendConfig.url || '';
    document.getElementById('backend-key').value = backendConfig.apiKey || '';
    document.getElementById('backend-autosync').checked = backendConfig.autoSync !== false;
    openModal('modal-backend');
}
function saveBackendConfig(e) {
    e.preventDefault(); if (!isAdmin()) return;
    backendConfig = { url: document.getElementById('backend-url').value.trim(), apiKey: document.getElementById('backend-key').value.trim(), autoSync: document.getElementById('backend-autosync').checked };
    localStorage.setItem(BACKEND_STORAGE_KEY, JSON.stringify(backendConfig));
    setSyncStatus('ok'); showToast('บันทึกการเชื่อมต่อแล้ว');
}
function disconnectBackend() {
    if (!isAdmin()) return;
    backendConfig = { url: '', apiKey: '', autoSync: true };
    localStorage.removeItem(BACKEND_STORAGE_KEY);
    setSyncStatus('local'); showToast('ยกเลิกการเชื่อมต่อแล้ว');
}
function scheduleCloudPush(isRestore = false) {
    if (!backendConfig.url || !backendConfig.autoSync || !canEdit()) return;
    clearTimeout(cloudPushTimer);
    cloudPushTimer = setTimeout(() => pushToCloud(true, isRestore), 1200);
}
async function pushToCloud(silent, isRestore = false) {
    if (!canEdit() || !backendConfig.url) return;
    setSyncStatus('syncing');
    try {
        const res = await fetch(backendConfig.url, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ apiKey: backendConfig.apiKey || '', rolePassword: currentRolePassword, isRestore: Boolean(isRestore), data: appData })
        });
        const json = await res.json();
        if (!json || !json.ok) throw new Error(json?.error || 'บันทึกไม่สำเร็จ');
        setSyncStatus('ok'); if (!silent) showToast('ส่งข้อมูลขึ้น Google Sheets แล้ว');
    } catch (err) {
        setSyncStatus('error'); if (!silent) showToast(err.message);
    }
}
async function syncFromCloud(silent) {
    if (!backendConfig.url) return;
    setSyncStatus('syncing', 'กำลังดึงข้อมูล...');
    try {
        const res = await fetch(backendConfig.url + '?api=1');
        const json = await res.json();
        if (json && json.ok && json.data && json.data.levels) {
            appData = alignWithDrive(json.data);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
            renderAll();
            setSyncStatus('ok'); if (!silent) showToast('ดึงข้อมูลล่าสุดจากชีตแล้ว');
        } else { setSyncStatus('ok'); }
    } catch (err) { setSyncStatus('error'); }
}

// ================= INIT =================
window.onload = function () {
    applyRole('VIEWER', '', true);
    switchTab('overview');
    setSyncStatus(backendConfig.url ? 'ok' : 'local');
    if (backendConfig.url) syncFromCloud(true);
};
