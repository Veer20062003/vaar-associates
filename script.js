const fleet=[
 {name:"Mini Truck",type:"small",capacity:"Up to 1 tonne",size:"8 FT",image:"assets/fleet/mini-truck.jpg",credit:"Oleg Yunakov",license:"CC BY-SA 4.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/4.0/",source:"https://commons.wikimedia.org/wiki/File:2017_Mahindra_Jeeto_mini_truck_-_02.jpg"},
 {name:"Light Commercial",type:"small",capacity:"Up to 2 tonnes",size:"10 FT",image:"assets/fleet/light-commercial.jpg",credit:"Andrew Bone",license:"CC BY 2.0",licenseUrl:"https://creativecommons.org/licenses/by/2.0/",source:"https://commons.wikimedia.org/wiki/File:Bajaj_mini-truck_(Piaggio)_(17159704565).jpg"},
 {name:"14 FT Truck",type:"medium",capacity:"Up to 4 tonnes",size:"14 FT",image:"assets/fleet/14ft-truck.jpg",credit:"formulanone",license:"CC BY-SA 2.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/2.0/",source:"https://commons.wikimedia.org/wiki/File:QEW_Toronto_-_KMM71_-_Tennessee_Freight_Truck_(40484168960).jpg"},
 {name:"19 FT Truck",type:"medium",capacity:"Up to 7 tonnes",size:"19 FT",image:"assets/fleet/19ft-truck.jpg",credit:"Therupeshbharti",license:"CC BY-SA 4.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/4.0/",source:"https://commons.wikimedia.org/wiki/File:2_Vehicle_Bharti_Logistics.jpg"},
 {name:"Container Truck",type:"heavy",capacity:"Up to 12 tonnes",size:"20 FT+",image:"assets/fleet/container-truck.jpg",credit:"David Valenzuela",license:"CC BY-SA 4.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/4.0/",source:"https://commons.wikimedia.org/wiki/File:Cargo_Container_Hauling_Truck.jpg"},
 {name:"Trailer",type:"heavy",capacity:"Heavy loads",size:"32 FT+",image:"assets/fleet/trailer.jpg",credit:"VynedJ",license:"CC BY 4.0",licenseUrl:"https://creativecommons.org/licenses/by/4.0/",source:"https://commons.wikimedia.org/wiki/File:MSC_container_truck_in_Montreal_20260629.jpg"}
];
let shipmentData=null;
function renderFleet(filter="all"){
 const items=filter==="all"?fleet:fleet.filter(v=>v.type===filter);
 document.getElementById("fleetGrid").innerHTML=items.map(v=>`
 <article class="fleet-card"><div class="fleet-image"><span class="fleet-vehicle-label">${v.size}</span><img src="${v.image}" alt="${v.name}" loading="lazy" /></div>
 <div class="fleet-info"><div><h3>${v.name}</h3><p>${v.capacity} · ${v.size}</p></div><a href="#quote" data-vehicle="${v.name}">Enquire →</a>
 <small class="fleet-credit">Photo: <a href="${v.source}" target="_blank" rel="noopener noreferrer">${v.credit}</a> · <a href="${v.licenseUrl}" target="_blank" rel="noopener noreferrer">${v.license}</a></small></div></article>`).join("");
}
function showToast(message){
 const toast=document.getElementById("toast");toast.textContent=message;toast.classList.add("show");
 clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove("show"),2400);
}
function estimatePrice(vehicle,weight){
 const base={
  "Mini Truck":2200,
  "Light Commercial":3000,
  "14 FT Truck":4800,
  "19 FT Truck":6500,
  "Container Truck":9000,
  "Container":9000,
  "Container truck":9000,
  "Trailer":15000,
  "Trailer / heavy vehicle":15000
 };
 const amount=(base[vehicle]||3500)+Math.ceil(Number(weight)/100)*18;
 return `Indicative estimate: ₹${amount.toLocaleString("en-IN")}+. Final pricing depends on route, load and vehicle availability.`;
}
document.getElementById("quoteForm").addEventListener("submit",e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());shipmentData=data;
 document.getElementById("resultPickup").textContent=data.pickup;
 document.getElementById("resultDestination").textContent=data.destination;
 document.getElementById("resultVehicle").textContent=data.vehicle;
 document.getElementById("resultWeight").textContent=`${Number(data.weight).toLocaleString("en-IN")} kg`;
 document.getElementById("estimateText").textContent=estimatePrice(data.vehicle,data.weight);
 document.getElementById("quoteModal").showModal();
});
document.getElementById("closeQuote").addEventListener("click",()=>document.getElementById("quoteModal").close());
document.getElementById("leadForm").addEventListener("submit",e=>{
 e.preventDefault();const customer=Object.fromEntries(new FormData(e.target).entries());
 const requests=JSON.parse(localStorage.getItem("vaar-quote-requests")||"[]");
 const request={id:`VA${Date.now().toString().slice(-8)}`,date:new Date().toISOString(),customer,shipment:shipmentData,status:"New"};
 requests.unshift(request);
 localStorage.setItem("vaar-quote-requests",JSON.stringify(requests));e.target.reset();
 const message=[
  "New transport quote enquiry — Vaar Associates",
  `Reference: ${request.id}`,
  `Name: ${customer.name}`,
  `Phone: ${customer.phone}`,
  `Pickup: ${shipmentData.pickup}`,
  `Destination: ${shipmentData.destination}`,
  `Vehicle: ${shipmentData.vehicle}`,
  `Load: ${Number(shipmentData.weight).toLocaleString("en-IN")} kg`,
  estimatePrice(shipmentData.vehicle,shipmentData.weight)
 ].join("\n");
 document.getElementById("quoteModal").close();
 const whatsappUrl=`https://wa.me/916202467233?text=${encodeURIComponent(message)}`;
 const whatsappTab=window.open(whatsappUrl,"_blank");
 if(whatsappTab){whatsappTab.opener=null;showToast("WhatsApp opened—review and tap Send");}
 else window.location.assign(whatsappUrl);
});
document.getElementById("fleetTabs").addEventListener("click",e=>{
 const button=e.target.closest("[data-fleet]");if(!button)return;
 document.querySelectorAll("[data-fleet]").forEach(item=>item.classList.remove("active"));button.classList.add("active");renderFleet(button.dataset.fleet);
});
document.getElementById("fleetGrid").addEventListener("click",e=>{
 const link=e.target.closest("[data-vehicle]");if(!link)return;
 const select=document.querySelector("#quoteForm select");
 const match=Array.from(select.options).find(option=>option.text.toLowerCase().includes(link.dataset.vehicle.toLowerCase())||link.dataset.vehicle.toLowerCase().includes(option.text.toLowerCase()));
 if(match)select.value=match.value;
});
document.getElementById("menuButton").addEventListener("click",()=>document.getElementById("nav").classList.toggle("open"));
document.querySelectorAll(".nav a").forEach(link=>link.addEventListener("click",()=>document.getElementById("nav").classList.remove("open")));
document.getElementById("trackButton").addEventListener("click",()=>document.getElementById("trackingModal").showModal());
document.getElementById("closeTracking").addEventListener("click",()=>document.getElementById("trackingModal").close());
document.getElementById("trackingForm").addEventListener("submit",e=>{
 e.preventDefault();const id=new FormData(e.target).get("trackingId");const result=document.getElementById("trackingResult");
 result.innerHTML=`<strong>Booking ${id.toUpperCase()}</strong><p>Shipment is in dispatch preparation.</p><div class="tracking-progress"><div>Booked</div><div>Vehicle assigned</div><div>In transit</div><div>Delivered</div></div>`;
 result.classList.add("show");
});
document.getElementById("year").textContent=new Date().getFullYear();renderFleet();
