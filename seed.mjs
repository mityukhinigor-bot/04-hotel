export function seed(){
  const categories=[
    [1,'single','Одноместный стандарт',14,1,1,6,3500,'Номер для одного гостя с рабочим столом.'],
    [2,'double','Двухместный стандарт',20,1,2,8,5200,'Светлая комната с двуспальной кроватью.'],
    [3,'family','Семейный полулюкс',32,2,3,4,8500,'Спальня и гостиная с диваном для семьи.'],
    [4,'lux','Люкс Премиум',48,2,4,2,14000,'Две комнаты с панорамными окнами.']
  ].map(([id,code,name,square,rooms,guests,stock,price,description])=>({
    id,code,name,square,rooms,guests,stock,price,description,
    service_icons:[{name:'Wi-Fi'},{name:'Ванная комната'}]
  }))
  const prices=categories.map(c=>({id:c.id,code:c.code+'-2026',room_category_id:c.id,start_date:'2026-01-01',value:c.price}))
  prices.push({id:5,code:'double-winter',room_category_id:2,start_date:'2026-12-25',value:5600})
  const users=[
    {id:1,login:'admin',role:'admin',status:'working'},
    {id:2,login:'manager1',role:'manager',name:'Иван',surname:'Иванов',status:'working'}
  ]
  const bookings=[{id:1,code:'h564kl7',created_at:'2026-12-01T16:00:00',booking_status_id:2,
    arr_date:'2026-12-15',dep_date:'2026-12-20',room_category_id:2,total:26000,
    city:'Москва',email:'guest@example.org',phone:'+70000000000',guests:[
      {name:'Алексей',surname:'Петров',birthday:'1990-06-12',document_type_id:1,document_number:'0000000000',gender:'м'}]}]
  return {categories,prices,users,bookings}
}
