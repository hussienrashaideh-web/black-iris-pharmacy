const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || '';

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.static(__dirname));

// قائمة الأدوية الأردنية الـ 44 الافتراضية
const DEFAULT_PRODUCTS = [
  { id: 'd1', name: 'ريفانين 500 ملغم (Revanin 20 قرص)', cat: 'مسكنات ومضادات التهاب', price: 1.40, rx: false, desc: 'باراسيتامول - خافض للحرارة ومسكن للألم (JPM).', icon: '💊' },
  { id: 'd2', name: 'بنادول إكسترا (Panadol Extra 24 قرص)', cat: 'مسكنات ومضادات التهاب', price: 2.65, rx: false, desc: 'باراسيتامول 500 ملغم + كافيين لتسكين الصداع القوي.', icon: '💊' },
  { id: 'd3', name: 'تروفين 400 ملغم (Trufen 20 قرص)', cat: 'مسكنات ومضادات التهاب', price: 2.35, rx: false, desc: 'آيبوبروفين - مسكن لآلام الأسنان والمفاصل والالتهابات.', icon: '💊' },
  { id: 'd4', name: 'فولتارين 50 ملغم (Voltaren 20 قرص)', cat: 'مسكنات ومضادات التهاب', price: 4.85, rx: false, desc: 'ديكلوفيناك الصوديوم - مضاد التهاب ومسكن لآلام الظهر.', icon: '💊' },
  { id: 'd5', name: 'بروفين شراب للأطفال (Brufen 100mg/5ml)', cat: 'مسكنات ومضادات التهاب', price: 2.40, rx: false, desc: 'خافض للحرارة ومسكن للأطفال بنكهة البرتقال.', icon: '🧴' },
  { id: 'd6', name: 'ميوفين كبسول (Myofen 30 كبسولة)', cat: 'مسكنات ومضادات التهاب', price: 4.50, rx: false, desc: 'مرخي للعضلات ومسكن لآلام التشنج العضلي والرقبة.', icon: '💊' },
  { id: 'd7', name: 'أوجمنتين 1 غم (Augmentin 1g 14 قرص)', cat: 'مضادات حيوية', price: 11.85, rx: true, desc: 'أموكسيسيلين + كلافولانيك أسيد - مضاد حيوي واسع الطيف.', icon: '🧪' },
  { id: 'd8', name: 'أموكسيل 500 ملغم (Amoxil 20 كبسولة)', cat: 'مضادات حيوية', price: 4.20, rx: true, desc: 'أموكسيسيلين لعلاج التهابات الحلق والأذن والجهاز التنفسي.', icon: '🧪' },
  { id: 'd9', name: 'زيثروماكس 500 ملغم (Zithromax 3 أقراص)', cat: 'مضادات حيوية', price: 8.90, rx: true, desc: 'أزيثروميسين - جرعة واحدة يومياً لمدة 3 أيام.', icon: '🧪' },
  { id: 'd10', name: 'سيبروكسين 500 ملغم (Ciproxin 10 أقراص)', cat: 'مضادات حيوية', price: 9.40, rx: true, desc: 'سيبروفلوكساسين لعلاج التهابات المسالك البولية.', icon: '🧪' },
  { id: 'd11', name: 'فلاجيل 500 ملغم (Flagyl 20 قرص)', cat: 'مضادات حيوية', price: 2.15, rx: true, desc: 'ميترونيدازول - مطهر معوي ومضاد للطفيليات والبكتيريا اللاهوائية.', icon: '🧪' },
  { id: 'd12', name: 'جلوكوفاج 850 ملغم (Glucophage 30 قرص)', cat: 'أدوية السكري', price: 3.10, rx: true, desc: 'ميتفورمين - لتنظيم مستوى السكر في الدم من النوع الثاني.', icon: '🩸' },
  { id: 'd13', name: 'جلوكوفاج XR 750 ملغم (30 قرص ممتد)', cat: 'أدوية السكري', price: 5.45, rx: true, desc: 'ميتفورمين ممتد المفعول لطيف على المعدة.', icon: '🩸' },
  { id: 'd14', name: 'جانوفيا 100 ملغم (Januvia 28 قرص)', cat: 'أدوية السكري', price: 34.50, rx: true, desc: 'سيتاجليبتين - منظم حديث لسكر الدم بدون التسبب بهبوط.', icon: '🩸' },
  { id: 'd15', name: 'جارديانس 10 ملغم (Jardiance 30 قرص)', cat: 'أدوية السكري', price: 38.00, rx: true, desc: 'إمباجليفلوزين - للتحكم بالسكري وحماية القلب والكلى.', icon: '🩸' },
  { id: 'd16', name: 'دياميكرون MR 60 ملغم (Diamicron 30 قرص)', cat: 'أدوية السكري', price: 8.75, rx: true, desc: 'غليكلازايد - لتحفيز إفراز الإنسولين الطبيعي.', icon: '🩸' },
  { id: 'd17', name: 'أماريل 2 ملغم (Amaryl 30 قرص)', cat: 'أدوية السكري', price: 6.20, rx: true, desc: 'غليميبيرايد لخفض سكر الدم.', icon: '🩸' },
  { id: 'd18', name: 'قلم إنسولين لانتوس (Lantus SoloStar)', cat: 'أدوية السكري', price: 14.20, rx: true, desc: 'إنسولين غلارجين طويل المفعول (100 وحدة/مل).', icon: '💉' },
  { id: 'd19', name: 'كونكور 5 ملغم (Concor 30 قرص)', cat: 'القلب والضغط', price: 6.45, rx: true, desc: 'بيسوبرولول - لتنظيم ضغط الدم وضربات القلب.', icon: '❤️' },
  { id: 'd20', name: 'إكسفورج 5/160 ملغم (Exforge 28 قرص)', cat: 'القلب والضغط', price: 24.80, rx: true, desc: 'أملوديبين + فالسارتان - علاج مركب لارتفاع ضغط الدم.', icon: '❤️' },
  { id: 'd21', name: 'نورفاسك 5 ملغم (Norvasc 30 قرص)', cat: 'القلب والضغط', price: 9.15, rx: true, desc: 'أملوديبين - موسع للأوعية الدموية وخافض للضغط.', icon: '❤️' },
  { id: 'd22', name: 'ليبيتور 20 ملغم (Lipitor 30 قرص)', cat: 'القلب والضغط', price: 16.50, rx: true, desc: 'أتورفاستاتين - لخفض الكوليسترول والدهون الثلاثية.', icon: '❤️' },
  { id: 'd23', name: 'أسبرين بروتكت 100 ملغم (Aspirin Protect 30 قرص)', cat: 'القلب والضغط', price: 2.85, rx: false, desc: 'مميع للدم مغلف معوياً للوقاية من الجلطات.', icon: '❤️' },
  { id: 'd24', name: 'دافلون 500 ملغم (Daflon 30 قرص)', cat: 'القلب والضغط', price: 9.60, rx: false, desc: 'ديوسمين + هيسبيريدين - مقوي للأوعية الدموية وعلاج البواسير والدوالي.', icon: '❤️' },
  { id: 'd25', name: 'نيكسيوم 40 ملغم (Nexium 14 قرص)', cat: 'الجهاز الهضمي', price: 13.40, rx: false, desc: 'إيسوميبرازول - لعلاج قرحة المعدة والارتجاع المريئي والحموضة.', icon: '🩺' },
  { id: 'd26', name: 'لانزور 30 ملغم (Lanzor 14 كبسولة)', cat: 'الجهاز الهضمي', price: 7.80, rx: false, desc: 'لانسوبرازول - لحماية المعدة وتقليل إفراز الأحماض.', icon: '🩺' },
  { id: 'd27', name: 'جافيسكون شراب بالنعناع (Gaviscon 200ml)', cat: 'الجهاز الهضمي', price: 5.60, rx: false, desc: 'مفعول فوري لتهدئة حرقة المعدة وعسر الهضم.', icon: '🧴' },
  { id: 'd28', name: 'دوسباتالين 200 ملغم (Duspatalin 30 كبسولة)', cat: 'الجهاز الهضمي', price: 8.95, rx: false, desc: 'ميبفرين - لعلاج تقلصات القولون العصبي والانتفاخ.', icon: '🩺' },
  { id: 'd29', name: 'بسكوبان 10 ملغم (Buscopan 20 قرص)', cat: 'الجهاز الهضمي', price: 3.10, rx: false, desc: 'هيوسين - مضاد للتقلصات والمغص المعوي والكلوي.', icon: '🩺' },
  { id: 'd30', name: 'كريم فيوسيدين 2% (Fucidin Cream 15g)', cat: 'الجلدية والعناية', price: 3.75, rx: false, desc: 'حمض الفيوسيديك - مضاد حيوي موضعي للالتهابات الجلدية والجروح.', icon: '🧴' },
  { id: 'd31', name: 'جل ديفرين 0.1% (Differin Gel 30g)', cat: 'الجلدية والعناية', price: 8.20, rx: false, desc: 'أدابالين - لعلاج حب الشباب وتجديد خلايا البشرة.', icon: '🧴' },
  { id: 'd32', name: 'كريم كانيستين 1% (Canesten Cream 20g)', cat: 'الجلدية والعناية', price: 2.90, rx: false, desc: 'كلوتريمازول - مضاد للفطريات الجلدية.', icon: '🧴' },
  { id: 'd33', name: 'مرهم ميبو للحروق (MEBO Ointment 30g)', cat: 'الجلدية والعناية', price: 7.40, rx: false, desc: 'مرهم عشبي طبيعي لترميم الجلد وعلاج الحروق والجروح.', icon: '🧴' },
  { id: 'd34', name: 'غسول فم كورسوديل (Corsodyl 300ml)', cat: 'الجلدية والعناية', price: 5.80, rx: false, desc: 'كلورهيكسيدين 0.2% لعلاج التهابات اللثة وتعقيم الفم.', icon: '🦷' },
  { id: 'd35', name: 'كلاريتين 10 ملغم (Claritine 10 أقراص)', cat: 'مضادات الحساسية', price: 4.15, rx: false, desc: 'لوراتادين - مضاد للحساسية والرشح بدون نعاس.', icon: '🌿' },
  { id: 'd36', name: 'زيرتك 10 ملغم (Zyrtec 20 قرص)', cat: 'مضادات الحساسية', price: 5.90, rx: false, desc: 'سيتيريزين - فعال لحساسية الأنف والجيوب والجلد.', icon: '🌿' },
  { id: 'd37', name: 'بخاخ فنتولين (Ventolin Inhaler)', cat: 'مضادات الحساسية', price: 3.45, rx: true, desc: 'سالبوتامول - موسع للشعب الهوائية لحالات الربو وضيق النفس.', icon: '🌬️' },
  { id: 'd38', name: 'قطرة أوتريفين للكبار (Otrivin 0.1%)', cat: 'مضادات الحساسية', price: 2.10, rx: false, desc: 'زايلوميتازولين - لفتح احتقان وانسداد الأنف بسرعة.', icon: '💧' },
  { id: 'd39', name: 'بيتاسيرك 16 ملغم (Betaserc 30 قرص)', cat: 'الأعصاب', price: 8.40, rx: true, desc: 'بيتاهستين - لعلاج الدوخة والدوار وطنين الأذن (متلازمة منيير).', icon: '🧠' },
  { id: 'd40', name: 'ستوجيرون 25 ملغم (Stugeron 50 قرص)', cat: 'الأعصاب', price: 4.30, rx: false, desc: 'سيناريزين - لتحسين التروية الدموية وعلاج دوار الحركة.', icon: '🧠' },
  { id: 'd41', name: 'نيوروبيون أقراص (Neurobion 20 قرص)', cat: 'الأعصاب', price: 4.65, rx: false, desc: 'مجموعة فيتامينات B1, B6, B12 لتقوية الأعصاب وعلاج التنميل.', icon: '🧠' },
  { id: 'd42', name: 'فيتامين د3 50000 وحدة (Biovit D3 8 كبسولات)', cat: 'فيتامينات ومكملات', price: 6.80, rx: false, desc: 'كبسولة أسبوعية لتعويض نقص فيتامين د وتقوية المناعة.', icon: '☀️' },
  { id: 'd43', name: 'سنتروم للبالغين (Centrum 30 قرص)', cat: 'فيتامينات ومكملات', price: 11.50, rx: false, desc: 'مكمل غذائي متكامل بالفيتامينات والمعادن اليومية.', icon: '☀️' },
  { id: 'd44', name: 'فيروجلوبين كبسول (Feroglobin 30 كبسولة)', cat: 'فيتامينات ومكملات', price: 8.25, rx: false, desc: 'حديد + زنك + حمض الفوليك لعلاج فقر الدم وزيادة النشاط.', icon: '☀️' }
];

// نماذج قاعدة البيانات (Schemas)
const ProductSchema = new mongoose.Schema({
  id: String, name: String, cat: String, price: Number, rx: Boolean, desc: String, icon: String
});
const OrderSchema = new mongoose.Schema({
  id: String, customer: String, phone: String, address: String, items: String, total: Number, status: String, date: String
});
const PrescriptionSchema = new mongoose.Schema({
  id: String, name: String, phone: String, notes: String, image: String, status: String, date: String
});

const Product = mongoose.model('Product', ProductSchema);
const Order = mongoose.model('Order', OrderSchema);
const Prescription = mongoose.model('Prescription', PrescriptionSchema);

// الاتصال بقاعدة البيانات وتعبئة الأدوية لأول مرة
if (MONGO_URI) {
  mongoose.connect(MONGO_URI).then(async () => {
    console.log('✅ تم الاتصال بقاعدة البيانات السحابية MongoDB بنجاح!');
    const count = await Product.countDocuments();
    if (count === 0) {
      await Product.insertMany(DEFAULT_PRODUCTS);
      console.log('💊 تم إدخال الـ 44 دواءً الأردني في قاعدة البيانات.');
    }
  }).catch(err => console.error('❌ خطأ في الاتصال بـ MongoDB:', err));
}

// مسارات المنتجات
app.get('/api/products', async (req, res) => {
  const products = await Product.find().sort({ _id: -1 });
  res.json(products);
});
app.post('/api/products', async (req, res) => {
  const newProduct = await Product.create({ id: 'd' + Date.now(), ...req.body });
  res.status(201).json(newProduct);
});

// مسارات الطلبات
app.get('/api/orders', async (req, res) => {
  const orders = await Order.find().sort({ _id: -1 });
  res.json(orders);
});
app.post('/api/orders', async (req, res) => {
  const newOrder = await Order.create({
    id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
    date: new Date().toLocaleString('ar-JO'),
    status: 'قيد التجهيز',
    ...req.body
  });
  res.status(201).json(newOrder);
});
app.patch('/api/orders/:id', async (req, res) => {
  const order = await Order.findOneAndUpdate({ id: req.params.id }, { status: req.body.status }, { new: true });
  res.json(order);
});

// مسارات الوصفات الطبية
app.get('/api/prescriptions', async (req, res) => {
  const rxs = await Prescription.find().sort({ _id: -1 });
  res.json(rxs);
});
app.post('/api/prescriptions', async (req, res) => {
  const newRx = await Prescription.create({
    id: 'RX-' + Math.floor(100 + Math.random() * 900),
    date: new Date().toLocaleString('ar-JO'),
    status: 'بانتظار المراجعة',
    ...req.body
  });
  res.status(201).json(newRx);
});
app.patch('/api/prescriptions/:id', async (req, res) => {
  const rx = await Prescription.findOneAndUpdate({ id: req.params.id }, { status: req.body.status }, { new: true });
  res.json(rx);
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'pharmacy.html')));

app.listen(PORT, () => {
  console.log(`✅ سيرفر صيدلية السوسنة السوداء يعمل على المنفذ ${PORT}`);
});
