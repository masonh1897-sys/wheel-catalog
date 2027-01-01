// Catalog data. Edit this file to change the site's products: one entry per wheel.
// SAMPLE DATA: every name, price, weight and size below is made up for testing.
// style: five | split | multi | mesh | turbine | steel     spokes: how many to draw
// finishes: silver | gunmetal | black | bronze | white      bolts: "count x circle in mm"
const WHEELS = [
  {id:"harrow",   name:"Harrow",   style:"five",   spokes:5,  finishes:["silver","black","bronze"],   sizes:["17x7.5","18x8","19x8.5"], bolts:["5x112","5x114.3"], offset:"35 to 45", bore:73.1, load:690, kg:9.4,  price:245, make:"Flow formed"},
  {id:"tarn",     name:"Tarn",     style:"split",  spokes:5,  finishes:["gunmetal","silver"],         sizes:["18x8","19x8.5","20x9"],   bolts:["5x112","5x120"],   offset:"30 to 42", bore:72.6, load:725, kg:10.2, price:310, make:"Flow formed"},
  {id:"lattice",  name:"Lattice",  style:"mesh",   spokes:10, finishes:["bronze","silver","black"],   sizes:["16x7","17x7.5","18x8.5"], bolts:["4x100","5x100","5x114.3"], offset:"35 to 48", bore:73.1, load:615, kg:8.6, price:275, make:"Cast"},
  {id:"gyre",     name:"Gyre",     style:"turbine",spokes:9,  finishes:["silver","white"],            sizes:["17x7","18x8"],            bolts:["5x108","5x112"],   offset:"40 to 50", bore:65.1, load:650, kg:9.8,  price:230, make:"Cast"},
  {id:"fellside", name:"Fellside", style:"steel",  spokes:12, finishes:["black","white","silver"],    sizes:["15x6","16x6.5"],          bolts:["4x100","5x112"],   offset:"38 to 45", bore:57.1, load:600, kg:8.9,  price:85,  make:"Pressed steel"},
  {id:"tenfold",  name:"Tenfold",  style:"multi",  spokes:10, finishes:["black","gunmetal"],          sizes:["18x8.5","19x9","20x9.5"], bolts:["5x114.3","5x120"], offset:"22 to 38", bore:73.1, load:710, kg:9.1,  price:340, make:"Flow formed"},
  {id:"kestrel",  name:"Kestrel",  style:"split",  spokes:6,  finishes:["bronze","black"],            sizes:["17x8","18x9"],            bolts:["6x139.7"],         offset:"0 to 25",  bore:106.1,load:1130,kg:12.4, price:295, make:"Cast"},
  {id:"moor",     name:"Moor",     style:"five",   spokes:6,  finishes:["gunmetal","silver"],         sizes:["16x8","17x8.5"],          bolts:["6x139.7"],         offset:"-10 to 15",bore:106.1,load:1180,kg:12.9, price:220, make:"Cast"},
  {id:"comb",     name:"Comb",     style:"multi",  spokes:15, finishes:["silver","gunmetal","black"], sizes:["17x7.5","18x8","19x8.5"], bolts:["5x108","5x112","5x114.3"], offset:"35 to 48", bore:73.1, load:670, kg:9.6, price:260, make:"Cast"},
  {id:"sleet",    name:"Sleet",    style:"five",   spokes:7,  finishes:["white","silver"],            sizes:["15x6.5","16x7"],          bolts:["4x100","4x108"],   offset:"35 to 40", bore:67.1, load:560, kg:7.2,  price:165, make:"Cast"},
  {id:"vane",     name:"Vane",     style:"turbine",spokes:12, finishes:["gunmetal","black"],          sizes:["19x8.5","20x9"],          bolts:["5x112","5x120"],   offset:"28 to 40", bore:72.6, load:780, kg:11.3, price:365, make:"Forged"},
  {id:"filigree", name:"Filigree", style:"mesh",   spokes:14, finishes:["silver","gunmetal"],         sizes:["18x8.5","19x9.5"],        bolts:["5x112","5x120"],   offset:"25 to 40", bore:72.6, load:700, kg:8.8,  price:420, make:"Forged"},
];
