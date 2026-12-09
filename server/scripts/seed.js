const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Swap = require('../models/Swap');
const Message = require('../models/Message');
const { calculateValue } = require('../services/valueCalculator');

const users = [
  {
    name: 'Aether Grid Admin',
    email: 'admin@swapgrid.com',
    password: 'Admin@123',
    role: 'ADMIN',
    city: 'All India',
    state: 'HQ',
    bio: 'Chief Grid Moderator & Telemetry Controller. Supervising circular swaps, dispute arbitration, and platform health.',
    profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
    successfulSwaps: 18
  },
  {
    name: 'Ishaan Vaghela',
    email: 'ishaan@example.com',
    password: 'password123',
    city: 'All India',
    state: 'HQ',
    bio: 'Archival streetwear collector & denim restorer. Rotating vintage tees, workwear jackets, and Japanese selvedge.',
    profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    successfulSwaps: 7
  },
  {
    name: 'Ananya Sharma',
    email: 'ananya@example.com',
    password: 'password123',
    city: 'Bengaluru',
    state: 'Karnataka',
    bio: 'Minimalist wardrobe advocate. Trading slow-fashion linen, oversized knits, tailored coats, and clean silhouettes.',
    profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&auto=format&fit=crop&q=80',
    successfulSwaps: 11
  },
  {
    name: 'Rohan Kapoor',
    email: 'rohan@example.com',
    password: 'password123',
    city: 'Delhi',
    state: 'Delhi',
    bio: 'Gorpcore enthusiast & trail runner. Swapping technical shells, fleece layers, and trail footwear.',
    profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80',
    successfulSwaps: 6
  },
  {
    name: 'Priya Iyer',
    email: 'priya@example.com',
    password: 'password123',
    city: 'Pune',
    state: 'Maharashtra',
    bio: 'Handcrafted textiles and botanical indigo dyes. Rotating premium cotton resort shirts and breathable dresses.',
    profileImage: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&auto=format&fit=crop&q=80',
    successfulSwaps: 5
  },
  {
    name: 'Kabir Mehta',
    email: 'kabir@example.com',
    password: 'password123',
    city: 'Hyderabad',
    state: 'Telangana',
    bio: 'Vintage workwear collector. Hunting heavy canvas chore jackets, duck chore coats, and double-knee carpenter pants.',
    profileImage: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&auto=format&fit=crop&q=80',
    successfulSwaps: 8
  },
  {
    name: 'Zoya Khan',
    email: 'zoya@example.com',
    password: 'password123',
    city: 'Kolkata',
    state: 'West Bengal',
    bio: 'High-fashion editorial collector. Swapping structured blazers, slip skirts, and vintage designer accessories.',
    profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
    successfulSwaps: 4
  },
  {
    name: 'Aarav Singhania',
    email: 'aarav@example.com',
    password: 'password123',
    city: 'Jaipur',
    state: 'Rajasthan',
    bio: 'Heritage cotton and artisanal block-print collector. Trading raw denim, chore jackets, and retro sunglasses.',
    profileImage: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop&q=80',
    successfulSwaps: 3
  },
  {
    name: 'Diya Patel',
    email: 'diya@example.com',
    password: 'password123',
    city: 'Ahmedabad',
    state: 'Gujarat',
    bio: 'Contemporary sustainable wardrobe curator. Trading organic cotton basics, summer midi dresses, and linen pieces.',
    profileImage: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=300&auto=format&fit=crop&q=80',
    successfulSwaps: 6
  },
  {
    name: 'Vikram Rathore',
    email: 'vikram@example.com',
    password: 'password123',
    city: 'Chandigarh',
    state: 'Punjab',
    bio: 'Streetwear head and collector of oversized hoodies, retro basketball sneakers, and cargo trousers.',
    profileImage: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&auto=format&fit=crop&q=80',
    successfulSwaps: 9
  },
  {
    name: 'Meera Nambiar',
    email: 'meera@example.com',
    password: 'password123',
    city: 'Chennai',
    state: 'Tamil Nadu',
    bio: 'Slow-fashion champion. Trading lightweight poplin shirts, breathable pleated skirts, and summer flats.',
    profileImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop&q=80',
    successfulSwaps: 5
  }
];

const realisticItems = [
  // --- JACKETS & OUTERWEAR (1-8) ---
  {
    title: "Arc'teryx Beta LT GORE-TEX Shell Jacket",
    description: "Breathable, lightweight 3L GORE-TEX jacket. Taped seams, pit zips, storm hood. Pristine condition with zero delamination. Worn on one Himalayan trek.",
    category: "Jacket",
    brand: "Arc'teryx",
    size: "L",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1544441893-675973e31985?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Carhartt WIP Detroit Relaxed Canvas Jacket",
    description: "12 oz organic Dearborn canvas with blanket lining and corduroy collar. Heavy brass zip, zipped chest pocket. Beautiful vintage patina.",
    category: "Jacket",
    brand: "Carhartt",
    size: "M",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "The North Face 1996 Retro Nuptse 700-Down Puffer",
    description: "Iconic boxy silhouette packed with RDS-certified 700-fill goose down. Ripstop water-repellent shell with stowable collar hood.",
    category: "Jacket",
    brand: "The North Face",
    size: "L",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Zara Tailored Double-Breasted Camel Wool Coat",
    description: "Structured wool-blend overcoat with peaked lapels and horn buttons. Camel colorway, fully satin-lined interior. Worn twice for formal events.",
    category: "Jacket",
    brand: "Zara",
    size: "M",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1539533018447-63fcce667823?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Levi's Classic Trucker Denim Jacket Stone Wash",
    description: "Classic point collar, button flap chest pockets, adjustable waist tabs. 100% heavyweight cotton that softens with every wear.",
    category: "Jacket",
    brand: "Levi's",
    size: "M",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Puma T7 Heritage Retro Track Jacket",
    description: "Archive silhouette with contrast 7cm sleeve panels. Ribbed stand collar, dual welt pockets, retro gold zipper pull.",
    category: "Jacket",
    brand: "Puma",
    size: "M",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Patagonia Torrentshell 3L Waterproof Parka",
    description: "H2No Performance Standard 3-layer waterproof/breathable barrier for extreme weather protection. Microfleece-lined neck.",
    category: "Jacket",
    brand: "Patagonia",
    size: "XL",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1571455786673-9d9d6c194f90?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Massimo Dutti Relaxed Trench Coat with Belt",
    description: "Water-resistant cotton blend gabardine fabric. Storm flap, horn buckles, and back vent. Elegant fluid drape.",
    category: "Jacket",
    brand: "Massimo Dutti",
    size: "S",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&auto=format&fit=crop&q=80"
  },

  // --- HOODIES & SWEATSHIRTS (9-14) ---
  {
    title: "Nike ACG Therma-FIT Heavyweight Oversized Hoodie",
    description: "Heavyweight 450 GSM brushed fleece with water-repellent finish. Kangaroo pocket with internal zippered phone pouch. Olive green.",
    category: "Hoodie",
    brand: "Nike",
    size: "XL",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Champion Reverse Weave Heavyweight Grey Hoodie",
    description: "Legendary athletic fleece cut on the cross-grain to resist vertical shrinkage. Signature ribbed side stretch gussets.",
    category: "Hoodie",
    brand: "Champion",
    size: "L",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1564557287817-3785e38ec1f5?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Fear of God Essentials Core Boxy Pullover",
    description: "Heavy 380 GSM cotton fleece with dropped shoulders and rubberized tonal Essentials 3D logo across back. Iron colorway.",
    category: "Hoodie",
    brand: "Fear of God",
    size: "M",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1503342394128-c104d54dba01?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Stüssy Stock Applique Brushed Pullover",
    description: "Embroidered archival signature logo across chest. Heavy cotton polyester blend, deep kangaroo pouch, double-layered hood.",
    category: "Hoodie",
    brand: "Stüssy",
    size: "L",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Nike Solo Swoosh Vintage Mineral Hoodie",
    description: "Premium fleece with understated micro-swoosh embroidery. Mineral wash effect gives a natural sun-faded patina.",
    category: "Hoodie",
    brand: "Nike",
    size: "S",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1564557287817-3785e38ec1f5?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Adidas Originals Trefoil Heavy French Terry Hoodie",
    description: "Super-plush 400 GSM all-cotton French terry fleece. Oversized boxy drape, ribbed cuffs, classic trefoil embroidery.",
    category: "Hoodie",
    brand: "Adidas",
    size: "M",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1503342394128-c104d54dba01?w=800&auto=format&fit=crop&q=80"
  },

  // --- DENIM & JEANS (15-20) ---
  {
    title: "Levi's 501 Original Fit Vintage Selvedge Denim",
    description: "Rigid 100% cotton non-stretch denim. Button fly, authentic honeycombs fading, chain-stitched hem. No tears or blowout.",
    category: "Jeans",
    brand: "Levi's",
    size: "M",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1542272604-780c96856592?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Calvin Klein 90s Straight Fit Selvedge Jeans",
    description: "Authentic 90s vintage revival cut. Mid-rise with clean straight legs and embossed leather patch on the back waist.",
    category: "Jeans",
    brand: "Calvin Klein",
    size: "M",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1542272604-780c96856592?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Diesel 1995 D-Sire Baggy Wide Jeans",
    description: "Loose baggy fit with low waist and extra-long puddle leg. Treated with artisanal stone wash and subtle whiskers.",
    category: "Jeans",
    brand: "Diesel",
    size: "L",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1542272604-780c96856592?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Edwin ED-55 Regular Tapered Japanese Denim",
    description: "14 oz Kurabo red selvedge denim woven in Japan. Relaxed top block tapering gently to ankle. Natural indigo fade.",
    category: "Jeans",
    brand: "Edwin",
    size: "L",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1542272604-780c96856592?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Nudie Jeans Lean Dean Dry Cold Black Denim",
    description: "12 oz organic power stretch denim with pure black warp and weft. Slim tapered fit, copper trims, zero wash fade.",
    category: "Jeans",
    brand: "Nudie Jeans",
    size: "M",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1542272604-780c96856592?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Wrangler Retro 13MWZ Cowboy Cut Rigid Denim",
    description: "Heavy 14.75 oz heavyweight broken twill denim. High rise, flat copper rivets, authentic western pockets.",
    category: "Jeans",
    brand: "Wrangler",
    size: "M",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1542272604-780c96856592?w=800&auto=format&fit=crop&q=80"
  },

  // --- TROUSERS & PANTS (21-25) ---
  {
    title: "Zara Pleated Wide-Leg Smart Twill Trousers",
    description: "High-waisted draped twill trousers with double front pleats and side slip pockets. Slate grey, pairs cleanly with minimalist loafers.",
    category: "Trousers",
    brand: "Zara",
    size: "S",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Nike Club Fleece Tactical Cargo Sweatpants",
    description: "Warm brushed fleece jogging bottoms with dual tactical snap-closure cargo pockets and ribbed cuffs. Charcoal heather.",
    category: "Trousers",
    brand: "Nike",
    size: "L",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Carhartt WIP Double Knee Carpenter Pants",
    description: "Sturdy organic cotton canvas with reinforced double-layer knees, tool pockets, and hammer loop. Hamilton Brown tone.",
    category: "Trousers",
    brand: "Carhartt",
    size: "L",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Uniqlo Smart Ankle 2-Way Stretch Trousers",
    description: "Wrinkle-resistant wool-like fabric with hidden elastic waist. Sharp center crease that stays crisp through laundry.",
    category: "Trousers",
    brand: "Uniqlo",
    size: "M",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Dickies 874 Original Workwear Twill Trousers",
    description: "Indestructible 8.5 oz poly-cotton twill. Stain release finish, signature tunnel belt loops, straight leg fit.",
    category: "Trousers",
    brand: "Dickies",
    size: "M",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=800&auto=format&fit=crop&q=80"
  },

  // --- FOOTWEAR & SNEAKERS (26-34) ---
  {
    title: "Salomon XT-6 Gore-Tex Trail Runner Sneakers",
    description: "Agile Chassis system, Quicklace toggle, Contagrip outsole. Phantom Black colorway. Clean midsole with very light tread wear.",
    category: "Shoes",
    brand: "Salomon",
    size: "M",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Adidas Originals Samba Classic Leather",
    description: "Soft full-grain leather upper with suede T-toe overlay and gum rubber outsole. Core Black with Cloud White stripes. Insoles intact.",
    category: "Shoes",
    brand: "Adidas",
    size: "M",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Nike Dunk Low Retro Panda Sneakers",
    description: "Classic two-tone black and white colorway. Clean leather uppers with padded collar. Minimal heel drag, no creasing on toe box.",
    category: "Shoes",
    brand: "Nike",
    size: "L",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "New Balance 990v5 Made in USA Heritage Grey",
    description: "ENCAP midsole cushioning with premium pigskin suede overlays and breathable mesh underlays. Reflective N logos.",
    category: "Shoes",
    brand: "New Balance",
    size: "L",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1539185441755-769473a23570?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Converse Chuck 70 Vintage High-Top Canvas",
    description: "Heavy 12 oz organic canvas upper with gloss egret foxing, winged tongue stitching, and OrthoLite cushioned insole.",
    category: "Shoes",
    brand: "Converse",
    size: "M",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Dr. Martens 1461 Smooth Leather 3-Eye Shoes",
    description: "Iconic AirWair bouncing sole with yellow welt stitching. Polished smooth black leather. Barely broken in.",
    category: "Shoes",
    brand: "Dr. Martens",
    size: "M",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Birkenstock Boston Suede Clogs Taupe",
    description: "Anatomically shaped cork-latex footbed with velvety suede leather upper and adjustable metal pin buckle.",
    category: "Shoes",
    brand: "Birkenstock",
    size: "M",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Vans Old Skool Skate Shoes Black/White",
    description: "Classic canvas and suede side-stripe skate shoe. Padded collar, waffle rubber outsole, unworn in original box.",
    category: "Shoes",
    brand: "Vans",
    size: "L",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Nike Air Max 1 '86 Big Bubble OG Red",
    description: "Mesh and suede retro runner revival. Visible oversized Air chamber, vintage university red accents, flawless condition.",
    category: "Shoes",
    brand: "Nike",
    size: "L",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80"
  },

  // --- SWEATERS & KNITWEAR (35-40) ---
  {
    title: "Stüssy 8-Ball Mohair Knit Crewneck Sweater",
    description: "Ultra-soft brushed mohair blend knit with signature 8-ball jacquard back motif. Relaxed boxy streetwear drape.",
    category: "Sweater",
    brand: "Stüssy",
    size: "L",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Ralph Lauren Cable-Knit Combed Cotton Crew",
    description: "Knit from combed long-staple cotton yarns for plush softness. Ribbed trims and signature contrast pony embroidery.",
    category: "Sweater",
    brand: "Ralph Lauren",
    size: "M",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Acne Studios Oversized Ribbed Wool Turtleneck",
    description: "100% Shetland wool with chunky directional ribbing and relaxed dropped shoulders. Oatmeal melange hue.",
    category: "Sweater",
    brand: "Acne Studios",
    size: "S",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1554412933-514a83d2f3c8?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Uniqlo 100% Cashmere Crewneck Charcoal",
    description: "Superfine grade-A cashmere knit. Incredibly warm yet featherweight. Hand-washed once with wool detergent.",
    category: "Sweater",
    brand: "Uniqlo",
    size: "L",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Zara Chunky Cable Knit Buttoned Cardigan",
    description: "Boxy heavy knit with tortoise-shell buttons and deep ribbed hem. Ecru cream colorway, perfect autumn layering.",
    category: "Sweater",
    brand: "Zara",
    size: "M",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Aran Crafts 100% Merino Wool Heritage Fisherman Sweater",
    description: "Authentic honeycomb and diamond cable patterns representing wealth and luck. Handcrafted in Ireland from pure merino.",
    category: "Sweater",
    brand: "Aran Crafts",
    size: "XL",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&auto=format&fit=crop&q=80"
  },

  // --- T-SHIRTS (41-47) ---
  {
    title: "Uniqlo U Premium Heavyweight Boxy T-Shirt",
    description: "Designed by Christophe Lemaire in Paris. 100% thick compact cotton jersey with reinforced crew collar. Chalk white, unworn with tags.",
    category: "T-Shirt",
    brand: "Uniqlo",
    size: "L",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Comme des Garçons PLAY Red Heart Embroidered Tee",
    description: "Raw Japanese cotton jersey with iconic Filip Pagowski double heart applique on chest. Made in Japan.",
    category: "T-Shirt",
    brand: "Comme des Garçons",
    size: "M",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Carhartt WIP Work-in-Progress Pocket T-Shirt",
    description: "Heavy 6.7 oz single cotton jersey with square woven label on chest pocket. Washed black colorway.",
    category: "T-Shirt",
    brand: "Carhartt",
    size: "XL",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Nike Vintage 90s Embroidered Swoosh Boxy Tee",
    description: "Authentic single-stitch vintage tee. Subtle fade with center chest mini swoosh. No dry rot or seam fraying.",
    category: "T-Shirt",
    brand: "Nike",
    size: "L",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Patagonia P-6 Logo Responsibili-Tee",
    description: "100% recycled cotton/polyester knit made from scrap fabrics and recycled bottles. Screen-printed with PVC-free inks.",
    category: "T-Shirt",
    brand: "Patagonia",
    size: "M",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Stüssy Archival World Tour Graphic Tee",
    description: "Streetwear classic listing London, Paris, Tokyo, Los Angeles, and New York. Heavy carded cotton.",
    category: "T-Shirt",
    brand: "Stüssy",
    size: "M",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Zara Minimalist Heavy Weight Relaxed T-Shirt",
    description: "Dropped shoulders, reinforced ribbed collar. Sand tone washed cotton. Clean minimal everyday base.",
    category: "T-Shirt",
    brand: "Zara",
    size: "S",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1583744946564-b52ac1c389c8?w=800&auto=format&fit=crop&q=80"
  },

  // --- BUTTON-DOWN SHIRTS (48-53) ---
  {
    title: "Fabindia Hand-Spun Indigo Khadi Kurta Shirt",
    description: "Authentic handloom breathable khadi cotton with natural botanical indigo dye. Wooden buttons, mandarin collar. Pristine craftsmanship.",
    category: "Shirt",
    brand: "Fabindia",
    size: "L",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "H&M Edition Relaxed Linen Resort Camp Shirt",
    description: "Airy 100% French linen fabric with cuban camp collar. Earthy terracotta wash. Perfect for humid coastal climates.",
    category: "Shirt",
    brand: "H&M",
    size: "M",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Tommy Hilfiger Classic Oxford Cotton Button-Down",
    description: "Durable Oxford weave with embroidered heritage flag logo on left chest. Crisp spread collar and rounded barrel cuffs.",
    category: "Shirt",
    brand: "Tommy Hilfiger",
    size: "L",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Polo Ralph Lauren Washed Denim Western Shirt",
    description: "Snap pearl buttons, front and back pointed yokes, dual flap pockets. Medium indigo wash with authentic hand-sanding.",
    category: "Shirt",
    brand: "Ralph Lauren",
    size: "M",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Zara Structured Overshirt Jacket with Pockets",
    description: "Heavy twill overshirt with twin chest flap pockets and tonal metal snaps. Can be styled open over a tee or buttoned up.",
    category: "Shirt",
    brand: "Zara",
    size: "L",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Gitman Vintage Brushed Plaid Flannel Shirt",
    description: "Made in Pennsylvania from double-brushed Portuguese cotton flannel. Chalk buttons, locker loop, tailored fit.",
    category: "Shirt",
    brand: "Gitman Vintage",
    size: "M",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1508427953056-b00b8d78ebf5?w=800&auto=format&fit=crop&q=80"
  },

  // --- DRESSES & SKIRTS (54-58) ---
  {
    title: "Mango Flared Linen Summer Midi Dress",
    description: "Tiered A-line linen dress with adjustable tie shoulders and sweetheart neckline. Sun yellow, breezy for summer outings.",
    category: "Dress",
    brand: "Mango",
    size: "S",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Zara Satin Finish Slip Midi Dress",
    description: "Fluid draped cowl neckline with crossover thin back straps. Emerald green sheen with side slit. Elegant evening silhouette.",
    category: "Dress",
    brand: "Zara",
    size: "M",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Reformation Juliette High Slit Floral Dress",
    description: "Slim-fitting bodice with relaxed skirt and side slit. Sweetheart neckline with tie straps. Georgette fabric.",
    category: "Dress",
    brand: "Reformation",
    size: "S",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Zara High-Waist Knife Pleated Tennis Skirt",
    description: "Structured knife pleats with invisible side zip. Built-in interior undershorts for complete mobility.",
    category: "Skirt",
    brand: "Zara",
    size: "S",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1589782182703-2aaa69037b5b?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Levi's Deconstructed Denim A-Line Midi Skirt",
    description: "Raw hem reconstructed denim midi skirt with deep front slit. High rise, five-pocket styling, vintage stone wash.",
    category: "Skirt",
    brand: "Levi's",
    size: "M",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1589782182703-2aaa69037b5b?w=800&auto=format&fit=crop&q=80"
  },

  // --- SHORTS (59-62) ---
  {
    title: "H&M Relaxed Drawstring Cotton Poplin Shorts",
    description: "Lightweight summer shorts with elasticated drawstring waistband and deep side pockets. Khaki tone, easy casual staple.",
    category: "Shorts",
    brand: "H&M",
    size: "M",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Patagonia Baggies 5-Inch All-Wear Shorts",
    description: "Quick-drying 100% recycled nylon with DWR water-resistant finish. Mesh liner, elastic waist, vertical side pockets.",
    category: "Shorts",
    brand: "Patagonia",
    size: "L",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Nike Dri-FIT Stride 7-Inch Running Shorts",
    description: "Breathable stretch-woven fabric with ergonomic brief liner. Zippered back pocket holds large smartphone securely.",
    category: "Shorts",
    brand: "Nike",
    size: "M",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Carhartt WIP Rugged Flex Ripstop Utility Shorts",
    description: "Tough cotton ripstop fabric with multiple tool pockets, reinforced seat, and belt loops. Olive green.",
    category: "Shorts",
    brand: "Carhartt",
    size: "L",
    condition: "Good",
    imageUrl: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=800&auto=format&fit=crop&q=80"
  },

  // --- ACCESSORIES & OTHER (63-66) ---
  {
    title: "Ray-Ban Classic Wayfarer RB2140 Sunglasses",
    description: "Handcrafted Italian acetate frame in polished black with G-15 polarized crystal green lenses. 100% UV protection, zero scratches.",
    category: "Accessories",
    brand: "Ray-Ban",
    size: "Free Size",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Carhartt WIP Acrylic Watch Beanie Mustard",
    description: "Rib-knit warm acrylic fabric with folded cuff and woven Carhartt square label. Stretches comfortably.",
    category: "Accessories",
    brand: "Carhartt",
    size: "Free Size",
    condition: "New",
    imageUrl: "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "The North Face Base Camp 50L Duffle Bag",
    description: "Legendary water-resistant ballistic nylon with double stitching. Detachable alpine-cut shoulder straps. Pitch black.",
    category: "Other",
    brand: "The North Face",
    size: "Free Size",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Nike Heritage Elemental Crossbody Utility Bag",
    description: "Compact dual-zipper compartment with adjustable webbed shoulder strap. Ideal for phone, keys, and transit pass.",
    category: "Accessories",
    brand: "Nike",
    size: "Free Size",
    condition: "Like New",
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&auto=format&fit=crop&q=80"
  }
];

const seedDB = async () => {
  try {
    console.log('[Seed] Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('[Seed] Connected.');

    // Clear existing records
    await Promise.all([
      User.deleteMany(),
      Listing.deleteMany(),
      Swap.deleteMany(),
      Message.deleteMany()
    ]);
    console.log('[Seed] Database wiped clean.');

    // Create realistic users
    const createdUsers = await User.create(users);
    console.log(`[Seed] Created ${createdUsers.length} verified users (including 1 Admin).`);

    // Distribute listings across regular users
    const regularUsers = createdUsers.filter(u => u.role !== 'ADMIN');
    const createdListings = [];

    for (let i = 0; i < realisticItems.length; i++) {
      const item = realisticItems[i];
      const owner = regularUsers[i % regularUsers.length];
      const estimatedValue = calculateValue(item.category, item.brand, item.condition);

      const listing = await Listing.create({
        owner: owner._id,
        title: item.title,
        description: item.description,
        category: item.category,
        brand: item.brand,
        size: item.size,
        condition: item.condition,
        images: [{ url: item.imageUrl, publicId: `seed-${i}` }],
        estimatedValue,
        city: owner.city,
        state: owner.state,
        country: owner.country || 'India',
        status: 'AVAILABLE'
      });
      createdListings.push(listing);
    }
    console.log(`[Seed] Published ${createdListings.length} premium pieces onto Aether Grid.`);

    // Seed realistic swaps across multiple lifecycle states
    if (createdListings.length >= 12) {
      // Swap 1: Ishaan and Ananya (NEGOTIATING)
      const swap1 = await Swap.create({
        requester: regularUsers[0]._id, // Ishaan
        receiver: regularUsers[1]._id,  // Ananya
        offeredItem: createdListings[0]._id, // Arc'teryx Beta LT
        requestedItem: createdListings[3]._id, // Zara Camel Coat
        offeredValue: createdListings[0].estimatedValue,
        requestedValue: createdListings[3].estimatedValue,
        message: "Hey Ananya! Love the tailored camel coat. Offering my Arc'teryx Beta LT in exchange. Both pieces are in mint condition.",
        status: 'NEGOTIATING'
      });

      // Messages for Swap 1
      await Message.create([
        {
          swap: swap1._id,
          sender: regularUsers[0]._id,
          receiver: regularUsers[1]._id,
          message: "Hey Ananya, let me know if you would like extra measurements of the shoulder width."
        },
        {
          swap: swap1._id,
          sender: regularUsers[1]._id,
          receiver: regularUsers[0]._id,
          message: "Hey Ishaan! Yes please, what is the pit-to-pit measurement? The coat fits true to size M."
        },
        {
          swap: swap1._id,
          sender: regularUsers[0]._id,
          receiver: regularUsers[1]._id,
          message: "Pit to pit is exactly 22 inches! Fits comfortably over a hoodie as well."
        }
      ]);

      // Swap 2: Rohan and Priya (COMPLETED)
      const swap2 = await Swap.create({
        requester: regularUsers[2]._id, // Rohan
        receiver: regularUsers[3]._id,  // Priya
        offeredItem: createdListings[8]._id, // Nike ACG Hoodie
        requestedItem: createdListings[47]._id, // Fabindia Khadi Shirt
        offeredValue: createdListings[8].estimatedValue,
        requestedValue: createdListings[47].estimatedValue,
        message: "Hi Priya! Would love to swap the ACG Therma-fit fleece for your Indigo Khadi kurta.",
        status: 'COMPLETED',
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      });

      // Update listing statuses for completed swap
      await Listing.findByIdAndUpdate(createdListings[8]._id, { status: 'SWAPPED' });
      await Listing.findByIdAndUpdate(createdListings[47]._id, { status: 'SWAPPED' });

      // Messages for Swap 2
      await Message.create([
        {
          swap: swap2._id,
          sender: regularUsers[2]._id,
          receiver: regularUsers[3]._id,
          message: "Tracking number via Delhivery courier is DL98231024IN. Sent it out this morning!"
        },
        {
          swap: swap2._id,
          sender: regularUsers[3]._id,
          receiver: regularUsers[2]._id,
          message: "Received the hoodie today! Fits amazingly. Hope you got the kurta package as well."
        },
        {
          swap: swap2._id,
          sender: regularUsers[2]._id,
          receiver: regularUsers[3]._id,
          message: "Yes! Received in perfect condition. Thank you so much for the smooth circular trade!"
        }
      ]);

      // Swap 3: Kabir and Ishaan (PENDING)
      await Swap.create({
        requester: regularUsers[4]._id, // Kabir
        receiver: regularUsers[0]._id,  // Ishaan
        offeredItem: createdListings[1]._id, // Carhartt Detroit Jacket
        requestedItem: createdListings[14]._id, // Levi's 501 Selvedge
        offeredValue: createdListings[1].estimatedValue,
        requestedValue: createdListings[14].estimatedValue,
        message: "Hi Ishaan, looking to barter my Carhartt Detroit for your 501 selvedge jeans. Both are vintage workwear grails.",
        status: 'PENDING'
      });

      // Swap 4: Zoya and Diya (ACCEPTED)
      const swap4 = await Swap.create({
        requester: regularUsers[5]._id, // Zoya
        receiver: regularUsers[7]._id,  // Diya
        offeredItem: createdListings[53]._id, // Mango Flared Dress
        requestedItem: createdListings[54]._id, // Zara Satin Slip Dress
        offeredValue: createdListings[53].estimatedValue,
        requestedValue: createdListings[54].estimatedValue,
        message: "Hi Diya! The satin slip dress looks stunning. Would you consider trading for the Mango yellow midi?",
        status: 'ACCEPTED'
      });

      await Message.create([
        {
          swap: swap4._id,
          sender: regularUsers[5]._id,
          receiver: regularUsers[7]._id,
          message: "Hi Diya! Sent the proposal over. Let me know when you'd like to dispatch."
        },
        {
          swap: swap4._id,
          sender: regularUsers[7]._id,
          receiver: regularUsers[5]._id,
          message: "Accepted! I'll pack it securely in a dust bag and schedule BlueDart pickup for tomorrow."
        }
      ]);

      // Swap 5: Aarav and Vikram (CANCELLED)
      await Swap.create({
        requester: regularUsers[6]._id, // Aarav
        receiver: regularUsers[8]._id,  // Vikram
        offeredItem: createdListings[62]._id, // Ray-Ban Wayfarer
        requestedItem: createdListings[27]._id, // Nike Dunk Panda
        offeredValue: createdListings[62].estimatedValue,
        requestedValue: createdListings[27].estimatedValue,
        message: "Hey Vikram, trade sunglasses for dunks?",
        status: 'CANCELLED'
      });

      // Swap 6: Meera and Ishaan (PENDING)
      await Swap.create({
        requester: regularUsers[9]._id, // Meera
        receiver: regularUsers[0]._id,  // Ishaan
        offeredItem: createdListings[48]._id, // H&M Linen Resort Shirt
        requestedItem: createdListings[40]._id, // Uniqlo U Heavyweight Boxy Tee
        offeredValue: createdListings[48].estimatedValue,
        requestedValue: createdListings[40].estimatedValue,
        message: "Hi Ishaan! I'd love to swap my linen camp collar shirt for your white Uniqlo U heavyweight tee.",
        status: 'PENDING'
      });

      console.log('[Seed] Created 6 diverse swap agreements with active bilateral communication channels.');
    }

    console.log('\n=============================================');
    console.log('✓ SEEDING COMPLETED SUCCESSFULLY!');
    console.log(`✓ Total Listings: ${createdListings.length}`);
    console.log(`✓ Total Users:    ${createdUsers.length}`);
    console.log('=============================================');
    console.log('🔑 ADMIN CREDENTIALS:');
    console.log('   Email:    admin@swapgrid.com');
    console.log('   Password: Admin@123');
    console.log('---------------------------------------------');
    console.log('👤 REGULAR USER TEST ACCOUNT:');
    console.log('   Email:    ishaan@example.com');
    console.log('   Password: password123');
    console.log('=============================================\n');

    process.exit(0);
  } catch (err) {
    console.error('[Seed Error]:', err);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDB();
}

module.exports = { users, realisticItems, seedDB };
