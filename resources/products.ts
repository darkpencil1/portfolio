import IProduct, { Orientation, ProductType } from "../types/ProductInterface";
import lida from "@/public/images/lida.jpg";
import kissat from "@/public/images/kissat.jpg";
import jouni from "@/public/images/jouni.jpg";
import boy_wall from "@/public/images/assets/boy-wall.png";
import shadowheart from "@/public/images/shadowheart.jpg";
import ukkokoli from "@/public/images/ukko-koli.jpg";
import ukko_koli_side from "@/public/images/ukko-koli-sivu.jpeg";
import ukkokoli_hanged from "@/public/images/ukko-koli-ripustettu.jpeg";
import winterfell from "@/public/images/winterfell.jpg";
import winterfell_promo from "@/public/images/winterfell-promo.jpg";

const products: IProduct[] = [
  {
    id: 1,
    name: {
      en: "Portrait painting",
      fi: "Muotokuvamaalaus",
    },
    productType: ProductType.COMMISSION,
    primer: {
      en: "Oil portrait of a subject of your choosing.",
      fi: "Öljymaalaus valitsemastasi kohteesta.",
    },
    description: {
      en: "A portrait painting where subject can be anything from you, your family member or your dog or a favourite character. It's up to you! I'll work from photos, so pick at least one you'd like me to base the painting on. Send me a message of what you have in mind or if you have any questions and let's get started.",
      fi: "Muotokuvamaalaus, jonka kohteen voit valita itse. Se voi olla esimerkiksi sinä, perheenjäsen, lemmikki tai suosikkihahmo. Työskentelen valokuvien pohjalta, joten valitse ainakin yksi kuva, jota haluat käyttää. Lähetä viestiä jos sinulla on idea tai kysy rohkeasti lisätietoja.",
    },
    snapshot: {
      en: "Get a portrait painting of yourself or your loved ones.",
      fi: "Tilaa muotokuvamaalaus itsestäsi tai läheisistäsi.",
    },
    imageUrl: lida,
    preview: lida,
    images: [lida, kissat, jouni],
    price: [{ price: 400 }],
    delivery: {
      en: "Pickup from Helsinki or postal within Finland",
      fi: "Nouto Helsingistä tai postitus Suomen sisällä",
    },
    estimatedTime: {
      en: "2 weeks",
      fi: "2 viikkoa",
    },
    orientation: Orientation.PORTRAIT,
  },
  {
    id: 2,
    name: {
      en: "Portrait drawing",
      fi: "Muotokuvapiirustus",
    },
    productType: ProductType.COMMISSION,
    primer: {
      en: "A portrait of a subject of your choosing.",
      fi: "Muotokuva valitsemastasi kohteesta.",
    },
    description: {
      en: "I'm happy to do a portrait drawing of you, your significant other, pet or character. With real people I'll work from a photo, so please select one or more you'd like me to use as a reference. Send me a message of what you have in mind and let's get started!",
      fi: "Teen mielelläni piirustuksen sinusta, läheisestäsi, lemmikistäsi tai hahmosta. Todellisista henkilöistä työskentelen valokuvan pohjalta — valitse yksi tai useampi referenssikuva. Lähetä viesti ideastasi ja aloitetaan!",
    },
    snapshot: {
      en: "Get a drawing of yourself or your loved ones.",
      fi: "Tilaa piirustus itsestäsi tai läheisistäsi.",
    },
    imageUrl: shadowheart,
    preview: shadowheart,
    images: [shadowheart, boy_wall],
    price: [{ price: 300 }],
    delivery: {
      en: "Ships after payment",
      fi: "Toimitetaan maksun jälkeen",
    },
    estimatedTime: {
      en: "1 week",
      fi: "1 viikko",
    },
    orientation: Orientation.PORTRAIT,
  },
  {
    id: 3,
    name: {
      en: "A view from Ukko-Koli to south",
      fi: "Etelään Ukko-Kolilta",
    },
    productType: ProductType.PAINTING,
    primer: {
      en: "An iconic view from on top of Koli",
      fi: "Ikoninen näkymä Kolin huipulta",
    },
    description: {
      en: "The painting depicts a view seen from top of Ukko-Koli southwards. Ukko-Koli is the highest point of Koli National Park.",
      fi: "Maalaus esittää näkymän Ukko-Kolin huipulta etelään Mäkränvaaralle päin.",
    },
    snapshot: {
      en: "Buy an iconic view from on top of Koli.",
      fi: "Osta ikoninen näkymä Kolin huipulta.",
    },
    imageUrl: ukkokoli,
    preview: ukkokoli,
    images: [ukkokoli, ukkokoli_hanged, ukko_koli_side],
    price: [{ price: 300 }],
    size: {
      en: "40x50 cm",
      fi: "40x50 cm",
    },
    delivery: {
      en: "Pickup from Helsinki or postal within Finland",
      fi: "Nouto Helsingistä tai postitus Suomen sisällä",
    },
    canvas: {
      en: "Stretched cotton, the frame had 2cm of depth",
      fi: "Puuvillakangas, pohjassa on noin 2cm syvyyttä",
    },
    material: {
      en: "Oil on canvas",
      fi: "Öljy kankaalle",
    },
    orientation: Orientation.PORTRAIT,
  },
  {
    id: 4,
    name: {
      en: "Winterfell",
      fi: "Winterfell",
    },
    productType: ProductType.PAINTING,
    primer: {
      en: "The House Stark castle from Game of Thrones",
      fi: "Starkien linna Game of Thronesista",
    },
    description: {
      en: "The castle is located in the North of Westeros and is the ancestral home of House Stark. On the left you can see the Godswood with the red weirwood. The castle is surrounded by a large wall and has several towers, including the main keep where the Stark family resides.",
      fi: "Linna sijaitsee Westerosin pohjoisosassa ja on Starkien suvun kotipaikka. Vasemmalla näkyy Godswood, jossa on punainen weirwood-puu. Linnaa ympäröi suuri muuri ja siinä on useita torneja, mukaan lukien päälinna, jossa Starkin perhe asuu.",
    },
    snapshot: {
      en: "The House Stark castle from Game of Thrones.",
      fi: "Starkien linna Game of Thronesista.",
    },
    imageUrl: winterfell,
    preview: winterfell,
    images: [winterfell, winterfell_promo],
    price: [{ price: 100 }],
    size: {
      en: "27x45 cm",
      fi: "27x45 cm",
    },
    delivery: {
      en: "Pickup from Helsinki or postal within Finland",
      fi: "Nouto Helsingistä tai postitus Suomen sisällä",
    },
    canvas: {
      en: "Hardboard",
      fi: "Kovalevy",
    },
    material: {
      en: "Oil",
      fi: "Öljyvärit",
    },
    orientation: Orientation.LANDSCAPE,
  },
];

export default products;
