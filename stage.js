// Kích thước sàn đấu theo đơn vị luật chơi (95 đơn vị = 1 mét) và danh sách sàn. Hình 3D của từng sàn nằm trong world.js.
const W=960,H=540,GY=462;
const STAGES=[{id:'suoi',n:'Suối khoáng nóng'},{id:'bien',n:'Bãi biển'},{id:'vutru',n:'Vũ trụ',grav:.42},{id:'sen',n:'Hồ sen'},{id:'dem',n:'Biển đêm'},{id:'tre',n:'Rừng tre'},{id:'samac',n:'Sa mạc'},{id:'tuyet',n:'Núi tuyết'},{id:'lua',n:'Núi lửa'},{id:'laudai',n:'Lâu đài Mây'},{id:'choica',n:'Chòi cá ven sông',e:110,dk:{x0:270,x1:690,h:112},dkf:{x0:205,x1:755,h:104,z:112}}];
