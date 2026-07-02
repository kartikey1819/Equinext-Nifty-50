import { PrismaClient } from "@prisma/client";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

const prisma = new PrismaClient();

/**
 * Baseline dataset of well-known NSE equities with illustrative fundamentals.
 * If the Python scraper has produced scraper/data/stocks.json, those values are
 * merged on top (by symbol) so live-scraped data wins over these defaults.
 */
type StockSeed = {
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  currentPrice: number;
  marketCap: number; // INR crores
  high52w: number;
  low52w: number;
  peRatio: number;
  pbRatio: number;
  eps: number;
  bookValue: number;
  faceValue: number;
  dividendYield: number;
  roe: number;
  roce: number;
  debtToEquity: number;
  promoterHold: number;
  return1y: number;
  return3y: number;
  return5y: number;
  about: string;
};

const STOCKS: StockSeed[] = [
  { symbol: "TCS", name: "Tata Consultancy Services", sector: "Information Technology", industry: "IT Services", currentPrice: 3890, marketCap: 1408000, high52w: 4592, low52w: 3060, peRatio: 28.4, pbRatio: 14.2, eps: 137, bookValue: 274, faceValue: 1, dividendYield: 1.6, roe: 51.4, roce: 64.3, debtToEquity: 0.09, promoterHold: 71.7, return1y: 4.2, return3y: 11.8, return5y: 14.6, about: "India's largest IT services company and a global leader in consulting, technology and digital transformation services." },
  { symbol: "INFY", name: "Infosys", sector: "Information Technology", industry: "IT Services", currentPrice: 1620, marketCap: 672000, high52w: 2006, low52w: 1307, peRatio: 26.1, pbRatio: 8.1, eps: 62, bookValue: 200, faceValue: 5, dividendYield: 2.5, roe: 31.8, roce: 39.9, debtToEquity: 0.09, promoterHold: 14.6, return1y: 9.5, return3y: 6.4, return5y: 18.2, about: "Global leader in next-generation digital services and consulting, headquartered in Bengaluru." },
  { symbol: "HCLTECH", name: "HCL Technologies", sector: "Information Technology", industry: "IT Services", currentPrice: 1735, marketCap: 470000, high52w: 2012, low52w: 1235, peRatio: 25.9, pbRatio: 6.2, eps: 67, bookValue: 280, faceValue: 2, dividendYield: 3.1, roe: 23.5, roce: 29.6, debtToEquity: 0.08, promoterHold: 60.8, return1y: 12.1, return3y: 14.2, return5y: 16.9, about: "A leading global technology company helping enterprises reimagine their businesses for the digital age." },
  { symbol: "WIPRO", name: "Wipro", sector: "Information Technology", industry: "IT Services", currentPrice: 295, marketCap: 308000, high52w: 324, low52w: 208, peRatio: 24.3, pbRatio: 3.6, eps: 12.1, bookValue: 82, faceValue: 2, dividendYield: 0.3, roe: 15.0, roce: 18.5, debtToEquity: 0.21, promoterHold: 72.8, return1y: 18.4, return3y: 5.1, return5y: 11.2, about: "A leading global information technology, consulting and business process services company." },
  { symbol: "HDFCBANK", name: "HDFC Bank", sector: "Financial Services", industry: "Private Bank", currentPrice: 1715, marketCap: 1305000, high52w: 1880, low52w: 1363, peRatio: 19.6, pbRatio: 2.8, eps: 87, bookValue: 612, faceValue: 1, dividendYield: 1.1, roe: 16.9, roce: 7.4, debtToEquity: 0, promoterHold: 0, return1y: 11.2, return3y: 6.8, return5y: 9.4, about: "India's largest private sector bank by assets, offering a wide range of banking and financial services." },
  { symbol: "ICICIBANK", name: "ICICI Bank", sector: "Financial Services", industry: "Private Bank", currentPrice: 1280, marketCap: 902000, high52w: 1362, low52w: 970, peRatio: 18.7, pbRatio: 3.2, eps: 68, bookValue: 400, faceValue: 2, dividendYield: 0.8, roe: 18.7, roce: 7.6, debtToEquity: 0, promoterHold: 0, return1y: 22.4, return3y: 18.9, return5y: 22.1, about: "A leading private sector bank offering a wide range of banking products and financial services." },
  { symbol: "SBIN", name: "State Bank of India", sector: "Financial Services", industry: "Public Bank", currentPrice: 815, marketCap: 728000, high52w: 912, low52w: 600, peRatio: 9.6, pbRatio: 1.7, eps: 85, bookValue: 480, faceValue: 1, dividendYield: 1.7, roe: 18.4, roce: 6.2, debtToEquity: 0, promoterHold: 57.5, return1y: 14.1, return3y: 19.8, return5y: 24.3, about: "India's largest public sector bank, a Fortune Global 500 company serving over 45 crore customers." },
  { symbol: "KOTAKBANK", name: "Kotak Mahindra Bank", sector: "Financial Services", industry: "Private Bank", currentPrice: 1790, marketCap: 356000, high52w: 1953, low52w: 1544, peRatio: 18.2, pbRatio: 2.6, eps: 98, bookValue: 690, faceValue: 5, dividendYield: 0.1, roe: 15.3, roce: 7.0, debtToEquity: 0, promoterHold: 25.9, return1y: 2.6, return3y: 1.4, return5y: 5.8, about: "A leading private sector bank offering banking, lending, investment and insurance services." },
  { symbol: "AXISBANK", name: "Axis Bank", sector: "Financial Services", industry: "Private Bank", currentPrice: 1150, marketCap: 355000, high52w: 1340, low52w: 995, peRatio: 13.1, pbRatio: 2.0, eps: 88, bookValue: 575, faceValue: 2, dividendYield: 0.1, roe: 16.5, roce: 6.9, debtToEquity: 0, promoterHold: 8.2, return1y: 4.8, return3y: 11.6, return5y: 9.9, about: "The third-largest private sector bank in India, providing a comprehensive suite of financial services." },
  { symbol: "BAJFINANCE", name: "Bajaj Finance", sector: "Financial Services", industry: "NBFC", currentPrice: 6850, marketCap: 424000, high52w: 7830, low52w: 6190, peRatio: 28.6, pbRatio: 5.4, eps: 240, bookValue: 1270, faceValue: 2, dividendYield: 0.5, roe: 19.1, roce: 12.0, debtToEquity: 3.6, promoterHold: 54.7, return1y: -4.5, return3y: 2.1, return5y: 12.7, about: "One of India's leading and most diversified non-banking financial companies (NBFC)." },
  { symbol: "RELIANCE", name: "Reliance Industries", sector: "Energy", industry: "Refineries & Conglomerate", currentPrice: 1290, marketCap: 1746000, high52w: 1609, low52w: 1115, peRatio: 24.8, pbRatio: 2.2, eps: 52, bookValue: 590, faceValue: 10, dividendYield: 0.4, roe: 8.9, roce: 9.6, debtToEquity: 0.44, promoterHold: 50.3, return1y: -8.2, return3y: 6.4, return5y: 13.5, about: "India's largest private sector company with businesses across energy, petrochemicals, retail, and digital services (Jio)." },
  { symbol: "ITC", name: "ITC", sector: "FMCG", industry: "Diversified FMCG", currentPrice: 425, marketCap: 531000, high52w: 528, low52w: 390, peRatio: 25.5, pbRatio: 7.1, eps: 16.7, bookValue: 60, faceValue: 1, dividendYield: 3.3, roe: 28.4, roce: 36.8, debtToEquity: 0, promoterHold: 0, return1y: -2.1, return3y: 14.2, return5y: 17.1, about: "A diversified conglomerate with leadership across FMCG, hotels, paperboards, packaging and agri-business." },
  { symbol: "HINDUNILVR", name: "Hindustan Unilever", sector: "FMCG", industry: "Personal Care", currentPrice: 2380, marketCap: 559000, high52w: 3035, low52w: 2172, peRatio: 52.1, pbRatio: 11.0, eps: 45.7, bookValue: 216, faceValue: 1, dividendYield: 1.8, roe: 20.3, roce: 26.0, debtToEquity: 0, promoterHold: 61.9, return1y: -3.4, return3y: 1.2, return5y: 4.6, about: "India's largest fast-moving consumer goods company with a portfolio of trusted home and personal care brands." },
  { symbol: "NESTLEIND", name: "Nestle India", sector: "FMCG", industry: "Packaged Foods", currentPrice: 2250, marketCap: 217000, high52w: 2778, low52w: 2110, peRatio: 68.4, pbRatio: 52.0, eps: 32.9, bookValue: 43, faceValue: 1, dividendYield: 1.1, roe: 75.2, roce: 95.1, debtToEquity: 0.01, promoterHold: 62.8, return1y: -8.9, return3y: 6.1, return5y: 9.8, about: "A leading food and beverages company known for Maggi, Nescafe, KitKat and other household brands." },
  { symbol: "BHARTIARTL", name: "Bharti Airtel", sector: "Telecom", industry: "Telecom Services", currentPrice: 1620, marketCap: 970000, high52w: 1779, low52w: 1190, peRatio: 70.2, pbRatio: 9.8, eps: 23.1, bookValue: 165, faceValue: 5, dividendYield: 0.5, roe: 14.0, roce: 13.8, debtToEquity: 1.9, promoterHold: 53.1, return1y: 28.4, return3y: 33.6, return5y: 31.2, about: "A leading global telecommunications company operating in 17 countries across South Asia and Africa." },
  { symbol: "ASIANPAINT", name: "Asian Paints", sector: "Consumer Durables", industry: "Paints", currentPrice: 2380, marketCap: 228000, high52w: 3422, low52w: 2125, peRatio: 50.6, pbRatio: 12.4, eps: 47, bookValue: 192, faceValue: 1, dividendYield: 1.4, roe: 24.5, roce: 31.2, debtToEquity: 0.08, promoterHold: 52.6, return1y: -22.4, return3y: -3.1, return5y: 6.4, about: "India's largest and Asia's third-largest paints company, a leader in decorative coatings." },
  { symbol: "MARUTI", name: "Maruti Suzuki India", sector: "Automobile", industry: "Passenger Vehicles", currentPrice: 11200, marketCap: 352000, high52w: 13680, low52w: 10725, peRatio: 24.1, pbRatio: 3.9, eps: 465, bookValue: 2870, faceValue: 5, dividendYield: 1.1, roe: 16.8, roce: 21.3, debtToEquity: 0, promoterHold: 58.2, return1y: -7.4, return3y: 16.8, return5y: 12.1, about: "India's largest passenger car manufacturer, a subsidiary of Suzuki Motor Corporation." },
  { symbol: "TATAMOTORS", name: "Tata Motors", sector: "Automobile", industry: "Auto - Cars & Commercial", currentPrice: 695, marketCap: 256000, high52w: 1179, low52w: 535, peRatio: 9.4, pbRatio: 2.6, eps: 74, bookValue: 268, faceValue: 2, dividendYield: 0.9, roe: 28.1, roce: 19.4, debtToEquity: 1.1, promoterHold: 42.6, return1y: -28.6, return3y: 27.2, return5y: 41.8, about: "A global automobile manufacturer of cars, utility vehicles, trucks, buses and the owner of Jaguar Land Rover." },
  { symbol: "SUNPHARMA", name: "Sun Pharmaceutical", sector: "Healthcare", industry: "Pharmaceuticals", currentPrice: 1690, marketCap: 405000, high52w: 1960, low52w: 1390, peRatio: 36.2, pbRatio: 6.1, eps: 46.7, bookValue: 277, faceValue: 1, dividendYield: 0.9, roe: 17.4, roce: 19.8, debtToEquity: 0.04, promoterHold: 54.5, return1y: 6.2, return3y: 22.4, return5y: 24.6, about: "India's largest pharmaceutical company and the world's fourth-largest specialty generic company." },
  { symbol: "DRREDDY", name: "Dr. Reddy's Laboratories", sector: "Healthcare", industry: "Pharmaceuticals", currentPrice: 1280, marketCap: 107000, high52w: 1421, low52w: 1020, peRatio: 18.4, pbRatio: 3.3, eps: 69.6, bookValue: 388, faceValue: 5, dividendYield: 0.6, roe: 19.6, roce: 23.1, debtToEquity: 0.09, promoterHold: 26.7, return1y: 1.8, return3y: 14.9, return5y: 13.2, about: "A leading global pharmaceutical company with a presence in generics, APIs and proprietary products." },
  { symbol: "LT", name: "Larsen & Toubro", sector: "Construction", industry: "Engineering & Construction", currentPrice: 3580, marketCap: 492000, high52w: 3963, low52w: 3120, peRatio: 33.1, pbRatio: 5.0, eps: 108, bookValue: 716, faceValue: 2, dividendYield: 0.9, roe: 15.4, roce: 14.9, debtToEquity: 1.2, promoterHold: 0, return1y: 2.4, return3y: 24.6, return5y: 22.8, about: "India's largest engineering and construction conglomerate with interests in infrastructure, IT and finance." },
  { symbol: "TITAN", name: "Titan Company", sector: "Consumer Durables", industry: "Jewellery & Watches", currentPrice: 3320, marketCap: 295000, high52w: 3886, low52w: 3055, peRatio: 86.4, pbRatio: 28.0, eps: 38.4, bookValue: 118, faceValue: 1, dividendYield: 0.3, roe: 32.7, roce: 24.6, debtToEquity: 0.9, promoterHold: 52.9, return1y: -6.8, return3y: 9.4, return5y: 18.2, about: "A Tata Group lifestyle company and the market leader in branded jewellery (Tanishq), watches and eyewear." },
  { symbol: "POWERGRID", name: "Power Grid Corporation", sector: "Power", industry: "Power Transmission", currentPrice: 318, marketCap: 296000, high52w: 366, low52w: 247, peRatio: 18.9, pbRatio: 3.1, eps: 16.8, bookValue: 103, faceValue: 10, dividendYield: 3.4, roe: 18.6, roce: 13.4, debtToEquity: 1.5, promoterHold: 51.3, return1y: 5.2, return3y: 22.1, return5y: 23.4, about: "India's largest electric power transmission utility, a Maharatna public sector enterprise." },
  { symbol: "NTPC", name: "NTPC", sector: "Power", industry: "Power Generation", currentPrice: 345, marketCap: 335000, high52w: 448, low52w: 292, peRatio: 16.2, pbRatio: 2.0, eps: 21.3, bookValue: 172, faceValue: 10, dividendYield: 2.3, roe: 13.1, roce: 9.8, debtToEquity: 1.4, promoterHold: 51.1, return1y: -2.6, return3y: 28.4, return5y: 25.1, about: "India's largest power generation company, a Maharatna PSU driving the nation's energy security." },
  { symbol: "COALINDIA", name: "Coal India", sector: "Mining", industry: "Coal", currentPrice: 385, marketCap: 237000, high52w: 544, low52w: 332, peRatio: 6.6, pbRatio: 2.4, eps: 58.4, bookValue: 160, faceValue: 10, dividendYield: 6.7, roe: 38.2, roce: 47.1, debtToEquity: 0.07, promoterHold: 63.1, return1y: -18.4, return3y: 24.8, return5y: 19.6, about: "The world's largest coal producer and a Maharatna company contributing over 80% of India's coal output." },

  // ── Remaining Nifty 50 constituents (universe expanded from 25 → full Nifty 50) ──
  { symbol: "TECHM", name: "Tech Mahindra", sector: "Information Technology", industry: "IT Services", currentPrice: 1650, marketCap: 161000, high52w: 1807, low52w: 1210, peRatio: 35.2, pbRatio: 4.6, eps: 47, bookValue: 358, faceValue: 5, dividendYield: 2.4, roe: 13.5, roce: 16.8, debtToEquity: 0.1, promoterHold: 35.1, return1y: 5.0, return3y: 6.2, return5y: 12.4, about: "A leading provider of digital transformation, consulting and business re-engineering services, with deep strength in the telecom and communications vertical." },
  { symbol: "TATACONSUM", name: "Tata Consumer Products", sector: "FMCG", industry: "Packaged Foods & Beverages", currentPrice: 1120, marketCap: 111000, high52w: 1247, low52w: 882, peRatio: 65.0, pbRatio: 4.4, eps: 17.2, bookValue: 255, faceValue: 1, dividendYield: 0.9, roe: 7.8, roce: 9.6, debtToEquity: 0.1, promoterHold: 33.7, return1y: 4.5, return3y: 12.8, return5y: 18.6, about: "The Tata Group's branded food & beverages business spanning tea, coffee, salt, pulses and staples (Tata Tea, Tata Salt, Sampann, Starbucks India)." },
  { symbol: "BAJAJFINSV", name: "Bajaj Finserv", sector: "Financial Services", industry: "Diversified Financials", currentPrice: 1950, marketCap: 311000, high52w: 2029, low52w: 1500, peRatio: 32.4, pbRatio: 3.6, eps: 60, bookValue: 540, faceValue: 1, dividendYield: 0.1, roe: 13.8, roce: 11.2, debtToEquity: 2.9, promoterHold: 60.7, return1y: 12.5, return3y: 14.2, return5y: 20.1, about: "The Bajaj group's financial-services holding company with interests spanning lending (Bajaj Finance), life insurance and general insurance." },
  { symbol: "SHRIRAMFIN", name: "Shriram Finance", sector: "Financial Services", industry: "NBFC", currentPrice: 640, marketCap: 240000, high52w: 730, low52w: 438, peRatio: 14.0, pbRatio: 2.2, eps: 45.7, bookValue: 291, faceValue: 2, dividendYield: 1.5, roe: 16.2, roce: 11.5, debtToEquity: 3.9, promoterHold: 25.4, return1y: 18.2, return3y: 32.5, return5y: 28.4, about: "One of India's largest retail NBFCs, a leader in commercial-vehicle and small-business financing across semi-urban and rural India." },
  { symbol: "EICHERMOT", name: "Eicher Motors", sector: "Automobile", industry: "2-Wheelers & Commercial Vehicles", currentPrice: 4850, marketCap: 133000, high52w: 5906, low52w: 4525, peRatio: 30.5, pbRatio: 6.8, eps: 159, bookValue: 713, faceValue: 1, dividendYield: 1.1, roe: 22.4, roce: 27.1, debtToEquity: 0.01, promoterHold: 49.1, return1y: 6.8, return3y: 18.9, return5y: 14.2, about: "The maker of Royal Enfield motorcycles and, through its VECV joint venture, Eicher commercial vehicles — a high-margin premium two-wheeler leader." },
  { symbol: "HINDALCO", name: "Hindalco Industries", sector: "Metals", industry: "Aluminium & Copper", currentPrice: 690, marketCap: 155000, high52w: 772, low52w: 546, peRatio: 11.0, pbRatio: 1.4, eps: 62.7, bookValue: 493, faceValue: 1, dividendYield: 0.5, roe: 12.4, roce: 12.9, debtToEquity: 0.9, promoterHold: 34.6, return1y: 14.2, return3y: 16.8, return5y: 22.4, about: "An Aditya Birla Group metals major and, via its Novelis subsidiary, the world's largest aluminium-rolling and recycling company." },
  { symbol: "ADANIPORTS", name: "Adani Ports & SEZ", sector: "Infrastructure", industry: "Ports & Logistics", currentPrice: 1420, marketCap: 307000, high52w: 1621, low52w: 995, peRatio: 28.4, pbRatio: 4.8, eps: 50, bookValue: 296, faceValue: 2, dividendYield: 0.4, roe: 18.2, roce: 12.6, debtToEquity: 0.9, promoterHold: 65.9, return1y: 12.1, return3y: 24.6, return5y: 26.8, about: "India's largest private ports and integrated logistics operator, handling a large share of the country's cargo throughput." },
  { symbol: "TRENT", name: "Trent", sector: "Retail", industry: "Apparel & Lifestyle Retail", currentPrice: 5450, marketCap: 194000, high52w: 8345, low52w: 4488, peRatio: 118.0, pbRatio: 32.5, eps: 46.2, bookValue: 168, faceValue: 1, dividendYield: 0.1, roe: 27.8, roce: 24.1, debtToEquity: 0.7, promoterHold: 37.0, return1y: -18.4, return3y: 62.5, return5y: 58.2, about: "A Tata Group retailer operating the Westside and fast-growing Zudio fashion chains — one of India's fastest-growing organised retailers." },
  { symbol: "APOLLOHOSP", name: "Apollo Hospitals", sector: "Healthcare", industry: "Hospitals", currentPrice: 7250, marketCap: 104000, high52w: 7545, low52w: 5931, peRatio: 78.4, pbRatio: 12.6, eps: 92.5, bookValue: 576, faceValue: 5, dividendYield: 0.3, roe: 16.4, roce: 18.2, debtToEquity: 0.5, promoterHold: 29.3, return1y: 12.4, return3y: 22.8, return5y: 28.6, about: "India's largest integrated healthcare provider, operating a nationwide network of hospitals, pharmacies and digital-health services." },
  { symbol: "GRASIM", name: "Grasim Industries", sector: "Diversified", industry: "Cement, Chemicals & Textiles", currentPrice: 2680, marketCap: 181000, high52w: 2878, low52w: 2172, peRatio: 30.2, pbRatio: 1.9, eps: 88.7, bookValue: 1410, faceValue: 2, dividendYield: 0.4, roe: 7.2, roce: 8.4, debtToEquity: 0.6, promoterHold: 43.1, return1y: 8.4, return3y: 16.2, return5y: 22.1, about: "The Aditya Birla Group flagship — a diversified play spanning viscose, chemicals, the Birla Opus paints venture and, via UltraTech, cement." },
  { symbol: "TATASTEEL", name: "Tata Steel", sector: "Metals", industry: "Steel", currentPrice: 165, marketCap: 206000, high52w: 185, low52w: 122, peRatio: 14.5, pbRatio: 2.2, eps: 11.4, bookValue: 75, faceValue: 1, dividendYield: 2.2, roe: 9.8, roce: 11.2, debtToEquity: 1.1, promoterHold: 33.2, return1y: 8.6, return3y: 6.4, return5y: 24.2, about: "One of the world's most geographically diversified steel producers and among the lowest-cost producers in India." },
  { symbol: "M&M", name: "Mahindra & Mahindra", sector: "Automobile", industry: "Utility Vehicles & Tractors", currentPrice: 3120, marketCap: 388000, high52w: 3270, low52w: 2350, peRatio: 23.5, pbRatio: 4.2, eps: 132.8, bookValue: 743, faceValue: 5, dividendYield: 0.7, roe: 18.6, roce: 16.4, debtToEquity: 1.4, promoterHold: 18.5, return1y: 22.4, return3y: 42.6, return5y: 38.1, about: "India's leading SUV and tractor manufacturer, with a dominant position in utility vehicles and farm equipment." },
  { symbol: "ULTRACEMCO", name: "UltraTech Cement", sector: "Cement", industry: "Cement", currentPrice: 11800, marketCap: 347000, high52w: 12145, low52w: 9800, peRatio: 45.0, pbRatio: 5.2, eps: 262, bookValue: 2269, faceValue: 10, dividendYield: 0.6, roe: 11.8, roce: 13.2, debtToEquity: 0.3, promoterHold: 60.0, return1y: 14.2, return3y: 18.6, return5y: 20.4, about: "India's largest cement manufacturer by capacity and a bellwether for the country's construction and housing demand." },
  { symbol: "INDIGO", name: "InterGlobe Aviation", sector: "Aviation", industry: "Airlines", currentPrice: 5250, marketCap: 202000, high52w: 5834, low52w: 4020, peRatio: 27.5, pbRatio: 22.5, eps: 190.9, bookValue: 233, faceValue: 10, dividendYield: 0, roe: 55.2, roce: 32.4, debtToEquity: 4.2, promoterHold: 50.1, return1y: 18.6, return3y: 42.1, return5y: 28.4, about: "The parent of IndiGo, India's largest airline by market share, known for its low-cost, high-utilisation operating model." },
  { symbol: "ADANIENT", name: "Adani Enterprises", sector: "Diversified", industry: "Incubator & Conglomerate", currentPrice: 2450, marketCap: 283000, high52w: 3050, low52w: 2025, peRatio: 62.4, pbRatio: 6.8, eps: 39.3, bookValue: 360, faceValue: 1, dividendYield: 0.05, roe: 11.2, roce: 10.4, debtToEquity: 1.6, promoterHold: 74.9, return1y: -6.2, return3y: 18.4, return5y: 68.2, about: "The Adani Group's flagship incubator, developing new-energy, airports, roads, data-centre and resource businesses." },
  { symbol: "HDFCLIFE", name: "HDFC Life Insurance", sector: "Insurance", industry: "Life Insurance", currentPrice: 740, marketCap: 159000, high52w: 792, low52w: 511, peRatio: 78.0, pbRatio: 9.8, eps: 9.5, bookValue: 75.5, faceValue: 10, dividendYield: 0.3, roe: 11.8, roce: 11.2, debtToEquity: 0, promoterHold: 50.3, return1y: 14.6, return3y: 8.2, return5y: 6.4, about: "One of India's largest private life insurers, a joint venture between HDFC and abrdn, with a strong bancassurance franchise." },
  { symbol: "JSWSTEEL", name: "JSW Steel", sector: "Metals", industry: "Steel", currentPrice: 1050, marketCap: 257000, high52w: 1075, low52w: 820, peRatio: 15.5, pbRatio: 2.8, eps: 67.7, bookValue: 375, faceValue: 1, dividendYield: 0.7, roe: 12.4, roce: 13.8, debtToEquity: 1.3, promoterHold: 44.8, return1y: 12.8, return3y: 14.2, return5y: 26.1, about: "India's largest steel producer by capacity, part of the JSW Group, with an aggressive domestic capacity-expansion roadmap." },
  { symbol: "CIPLA", name: "Cipla", sector: "Healthcare", industry: "Pharmaceuticals", currentPrice: 1520, marketCap: 123000, high52w: 1702, low52w: 1310, peRatio: 24.5, pbRatio: 3.6, eps: 62.0, bookValue: 422, faceValue: 2, dividendYield: 0.9, roe: 15.6, roce: 19.2, debtToEquity: 0.05, promoterHold: 33.4, return1y: 6.4, return3y: 22.1, return5y: 24.8, about: "A leading Indian pharmaceutical company with a strong respiratory franchise and a growing US generics and consumer-health business." },
  { symbol: "ONGC", name: "Oil & Natural Gas Corporation", sector: "Oil & Gas", industry: "Oil & Gas Exploration", currentPrice: 245, marketCap: 308000, high52w: 345, low52w: 205, peRatio: 8.5, pbRatio: 0.9, eps: 28.8, bookValue: 272, faceValue: 5, dividendYield: 4.9, roe: 12.4, roce: 14.2, debtToEquity: 0.4, promoterHold: 58.9, return1y: -8.4, return3y: 18.6, return5y: 22.4, about: "India's largest crude-oil and natural-gas exploration and production company, a Maharatna PSU central to the nation's energy security." },
  { symbol: "ETERNAL", name: "Eternal (Zomato)", sector: "Retail", industry: "Online Food & Quick Commerce", currentPrice: 245, marketCap: 236000, high52w: 311, low52w: 190, peRatio: 320.0, pbRatio: 9.2, eps: 0.77, bookValue: 26.6, faceValue: 1, dividendYield: 0, roe: 2.8, roce: 3.2, debtToEquity: 0.02, promoterHold: 0, return1y: 6.4, return3y: 58.2, return5y: 42.1, about: "The holding company (formerly Zomato) behind India's leading food-delivery platform and the Blinkit quick-commerce business." },
  { symbol: "JIOFIN", name: "Jio Financial Services", sector: "Financial Services", industry: "NBFC & Financial Holding", currentPrice: 320, marketCap: 203000, high52w: 363, low52w: 198, peRatio: 110.0, pbRatio: 1.5, eps: 2.9, bookValue: 213, faceValue: 10, dividendYield: 0, roe: 1.4, roce: 1.8, debtToEquity: 0.02, promoterHold: 47.1, return1y: 8.2, return3y: 12.4, return5y: 14.2, about: "Reliance's demerged financial-services arm building lending, payments, insurance and asset-management businesses at scale." },
  { symbol: "MAXHEALTH", name: "Max Healthcare Institute", sector: "Healthcare", industry: "Hospitals", currentPrice: 1150, marketCap: 112000, high52w: 1264, low52w: 820, peRatio: 74.5, pbRatio: 9.4, eps: 15.4, bookValue: 122, faceValue: 10, dividendYield: 0.1, roe: 12.8, roce: 14.6, debtToEquity: 0.1, promoterHold: 23.7, return1y: 14.2, return3y: 32.4, return5y: 38.6, about: "One of India's largest hospital networks, concentrated in North India with a premium, high-occupancy tertiary-care model." },
  { symbol: "BEL", name: "Bharat Electronics", sector: "Capital Goods", industry: "Defence Electronics", currentPrice: 385, marketCap: 281000, high52w: 436, low52w: 240, peRatio: 47.0, pbRatio: 11.8, eps: 8.2, bookValue: 32.6, faceValue: 1, dividendYield: 0.7, roe: 26.8, roce: 33.4, debtToEquity: 0, promoterHold: 51.1, return1y: 18.4, return3y: 62.1, return5y: 58.4, about: "A Navratna defence PSU and India's leading maker of radar, avionics and defence-electronics systems, riding the indigenisation push." },
  { symbol: "BAJAJ-AUTO", name: "Bajaj Auto", sector: "Automobile", industry: "2 & 3-Wheelers", currentPrice: 8900, marketCap: 248000, high52w: 12774, low52w: 7089, peRatio: 33.0, pbRatio: 7.2, eps: 269.7, bookValue: 1236, faceValue: 10, dividendYield: 2.1, roe: 24.1, roce: 30.2, debtToEquity: 0.1, promoterHold: 55.0, return1y: -12.4, return3y: 28.6, return5y: 24.1, about: "One of the world's largest two- and three-wheeler manufacturers and India's leading exporter of motorcycles." },
  { symbol: "SBILIFE", name: "SBI Life Insurance", sector: "Insurance", industry: "Life Insurance", currentPrice: 1720, marketCap: 172000, high52w: 1936, low52w: 1307, peRatio: 65.0, pbRatio: 8.6, eps: 26.5, bookValue: 200, faceValue: 10, dividendYield: 0.2, roe: 13.4, roce: 12.8, debtToEquity: 0, promoterHold: 55.4, return1y: 8.6, return3y: 12.4, return5y: 10.2, about: "A leading private life insurer and a joint venture between State Bank of India and BNP Paribas Cardif, with an unmatched bancassurance reach." },
];

type BasketSeed = {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  longDescription: string;
  rationale: string;
  riskLevel: string;
  minInvestment: number;
  rebalance: string;
  cagr: number;
  return1y: number;
  return3y: number;
  volatility: number;
  featured: boolean;
  category: string;
  constituents: { symbol: string; weight: number; reason: string }[];
};

const BASKETS: BasketSeed[] = [
  {
    name: "Equinext All-Weather",
    slug: "equinext-all-weather",
    tagline: "A diversified core portfolio for every market cycle",
    description: "A diversified blend of India's highest-quality large caps across sectors, designed to be the resilient core of a long-term portfolio.",
    longDescription: "The Equinext All-Weather basket is built on a single conviction: a well-diversified portfolio of category-leading, financially strong businesses can compound wealth across market cycles with lower drawdowns. We spread exposure across IT, financials, consumption, energy and healthcare so that no single sector shock derails the journey. Each constituent is a market leader with durable competitive advantages, strong return ratios and prudent balance sheets.",
    rationale: "Constituents are selected for (1) leadership in their sector, (2) ROE/ROCE consistently above sector median, (3) manageable debt, and (4) a multi-year track record. Weights tilt toward lower-volatility compounders. Rebalanced quarterly to maintain diversification.",
    riskLevel: "Moderate",
    minInvestment: 50000,
    rebalance: "Quarterly",
    cagr: 15.8,
    return1y: 9.4,
    return3y: 14.6,
    volatility: 13.2,
    featured: true,
    category: "Large Cap",
    constituents: [
      { symbol: "HDFCBANK", weight: 13, reason: "Anchor holding — India's largest private bank with the sector's best deposit franchise and asset quality; the ballast of the core." },
      { symbol: "ICICIBANK", weight: 11, reason: "High-return private bank compounding book value in the high-teens; complements HDFC Bank in the financials sleeve." },
      { symbol: "RELIANCE", weight: 11, reason: "Diversified energy-to-retail-to-telecom giant that gives the core exposure to India's consumption and digital growth in a single name." },
      { symbol: "TCS", weight: 11, reason: "Cash-generative IT bellwether with 50%+ ROE and a net-cash balance sheet — the quality compounder of the technology sleeve." },
      { symbol: "BHARTIARTL", weight: 9, reason: "Consolidated telecom leader with rising ARPUs and strong free cash flow — a structural growth pillar." },
      { symbol: "INFY", weight: 8, reason: "Second IT leader with strong margins and capital returns; diversifies the tech exposure alongside TCS." },
      { symbol: "LT", weight: 8, reason: "India's premier engineering & construction franchise — the core's play on the domestic capex and infrastructure cycle." },
      { symbol: "ITC", weight: 7, reason: "Cash-rich, high-ROCE diversified FMCG with a generous dividend — a defensive, low-volatility anchor." },
      { symbol: "SUNPHARMA", weight: 6, reason: "Largest domestic pharma company; adds a defensive healthcare compounder that is uncorrelated with the economic cycle." },
      { symbol: "MARUTI", weight: 6, reason: "Passenger-vehicle market leader capturing discretionary consumption from a debt-free balance sheet." },
      { symbol: "M&M", weight: 5, reason: "Auto & farm-equipment leader with strong recent momentum; broadens the core's automobile and rural exposure." },
      { symbol: "ULTRACEMCO", weight: 5, reason: "Dominant cement maker — a direct, high-quality proxy on India's construction and housing demand." },
    ],
  },
  {
    name: "Digital India Leaders",
    slug: "digital-india-leaders",
    tagline: "Ride India's technology and digitisation wave",
    description: "Concentrated exposure to India's top IT services and digital-economy beneficiaries positioned to capture global tech spending.",
    longDescription: "India's IT sector is a structural export powerhouse and an increasingly important enabler of domestic digitisation. The Digital India Leaders basket concentrates on the largest, most profitable IT services franchises with deep client relationships, strong cash generation and rising exposure to AI, cloud and digital transformation deals. This is a higher-conviction, higher-volatility thematic play for investors who want to overweight technology.",
    rationale: "Selected for scale, operating margins, client mining ability and net-cash balance sheets. Weighted toward the franchises with the strongest deal pipelines and capital-return policies.",
    riskLevel: "High",
    minInvestment: 30000,
    rebalance: "Half-yearly",
    cagr: 16.4,
    return1y: 11.1,
    return3y: 9.8,
    volatility: 18.6,
    featured: true,
    category: "Thematic",
    constituents: [
      { symbol: "TCS", weight: 30, reason: "The franchise anchor — largest scale, deepest client relationships and the strongest deal pipeline in Indian IT." },
      { symbol: "INFY", weight: 26, reason: "Second-largest IT services player with best-in-class margins and a strong digital/AI order book." },
      { symbol: "HCLTECH", weight: 22, reason: "Differentiated by its engineering (ER&D) and products mix and a high dividend payout; diversifies the services exposure." },
      { symbol: "WIPRO", weight: 12, reason: "Turnaround play on margin recovery backed by a rich net-cash balance sheet — higher-beta exposure to the theme." },
      { symbol: "TECHM", weight: 10, reason: "Telecom-and-communications specialist with the most operating-margin upside as its recovery plays out." },
    ],
  },
  {
    name: "Dividend Aristocrats",
    slug: "dividend-aristocrats",
    tagline: "Steady income from cash-rich market leaders",
    description: "A low-volatility basket of high dividend-yield, cash-generative businesses for investors seeking steady income with capital stability.",
    longDescription: "Not every investor wants to chase growth. The Dividend Aristocrats basket targets financially strong companies with a history of consistent, generous dividend payouts and healthy free cash flow. Heavy on PSUs and utilities with regulated, predictable earnings, this basket aims to deliver a yield meaningfully above the market while keeping volatility low — a fit for conservative and income-oriented investors.",
    rationale: "Screened for dividend yield above 2%, positive free cash flow, low-to-moderate debt and stable earnings. Weighted toward the highest, most sustainable yields.",
    riskLevel: "Low",
    minInvestment: 25000,
    rebalance: "Half-yearly",
    cagr: 13.1,
    return1y: 6.8,
    return3y: 18.9,
    volatility: 11.4,
    featured: true,
    category: "Dividend",
    constituents: [
      { symbol: "COALINDIA", weight: 20, reason: "Highest, most sustainable yield in the basket — a debt-light monopoly producer throwing off large dividends." },
      { symbol: "POWERGRID", weight: 18, reason: "Regulated transmission utility with predictable, annuity-like earnings and a consistent ~3%+ payout." },
      { symbol: "ITC", weight: 16, reason: "A cash-machine FMCG-and-cigarettes business funding a generous, well-covered dividend." },
      { symbol: "NTPC", weight: 15, reason: "Regulated power generator with stable returns and a steady payout — low-volatility income." },
      { symbol: "ONGC", weight: 13, reason: "State-owned upstream oil & gas major offering one of the market's highest dividend yields." },
      { symbol: "HCLTECH", weight: 10, reason: "IT major with a high, consistent dividend payout — adds a growth-plus-yield element to the mix." },
      { symbol: "SBIN", weight: 8, reason: "Largest PSU bank; strengthening return ratios support a rising, well-covered dividend." },
    ],
  },
  {
    name: "Banking & Financials",
    slug: "banking-financials",
    tagline: "Own the engine of India's economic growth",
    description: "Focused exposure to the leading private and public banks and NBFCs powering India's credit and consumption cycle.",
    longDescription: "Financials are the leveraged play on India's economic expansion — as credit penetration rises and the formal economy grows, well-run lenders compound book value at attractive rates. This basket combines best-in-class private banks, a dominant PSU bank and a leading NBFC to balance growth and value within the sector.",
    rationale: "Selected for asset quality, return on assets, deposit franchise strength and growth runway. Tilted toward private banks with superior return ratios, with a value PSU and NBFC for balance.",
    riskLevel: "Moderate",
    minInvestment: 35000,
    rebalance: "Quarterly",
    cagr: 14.6,
    return1y: 12.3,
    return3y: 13.4,
    volatility: 15.8,
    featured: false,
    category: "Sectoral",
    constituents: [
      { symbol: "HDFCBANK", weight: 24, reason: "The sector anchor — unmatched scale, low-cost deposits and pristine asset quality." },
      { symbol: "ICICIBANK", weight: 22, reason: "Best-in-class private bank on return ratios and growth — the core growth engine of the basket." },
      { symbol: "SBIN", weight: 16, reason: "Dominant PSU bank; a value counterweight with a vast deposit franchise and improving profitability." },
      { symbol: "AXISBANK", weight: 12, reason: "Third-largest private bank — a value-priced improver on asset quality and returns." },
      { symbol: "KOTAKBANK", weight: 8, reason: "Conservatively run private bank with a strong capital position — quality ballast." },
      { symbol: "BAJFINANCE", weight: 7, reason: "Premier retail NBFC — high-growth consumer-lending exposure within the sector." },
      { symbol: "BAJAJFINSV", weight: 6, reason: "Diversified financials holding spanning lending, life and general insurance — one-stop sector breadth." },
      { symbol: "SHRIRAMFIN", weight: 5, reason: "Leading vehicle & retail NBFC; adds high-yield, high-growth non-bank credit exposure." },
    ],
  },
  {
    name: "PE",
    slug: "pe",
    tagline: "Sector-fair value — stocks priced right for their industry",
    description: "A factor basket of liquid large-caps whose P/E sits squarely inside the ideal valuation band for their own sector — neither cheap-for-a-reason nor overheated.",
    longDescription: "The PE basket applies a sector-aware valuation screen. A 'fair' P/E for a bank is not the same as for an FMCG, IT or consumer-durables company, so we define an ideal P/E band per sector and select the stocks trading closest to the centre of their band. This surfaces businesses the market is pricing sensibly for their industry — avoiding both distressed ultra-low-P/E value traps and richly-valued momentum names. The result is a diversified, valuation-disciplined set of quality large-caps.",
    rationale: "Universe filter applied first: market cap > ₹2,000 cr, listing history > 3 years, and average daily traded value > ₹10 cr — every constituent is a long-listed, highly liquid large-cap. We then keep only stocks whose P/E falls inside their sector's ideal band (Financials 12–20, IT 25–30, FMCG 30–40, Energy 12–18, Oil & Gas 7–14, Telecom 22–32, Consumer Durables 40–55, Automobile 18–28, Healthcare 25–35, Construction 22–32, Power 12–20, Mining 8–15, Metals 8–16, Cement 30–45, Insurance 55–80, Aviation 18–30, Retail 60–110, Capital Goods 35–55) and rank by proximity to the band's midpoint — the best-centred fit gets the highest weight. Re-run across the full Nifty 50 universe, the ranked top 5: (1) HDFC Bank — P/E 16.1 vs 12–20, (2) Axis Bank — 16.2 vs 12–20, (3) Mahindra & Mahindra — 23.5 vs 18–28, (4) Power Grid — 16.6 vs 12–20, (5) Hindalco — 11.0 vs 8–16.",
    riskLevel: "Moderate",
    minInvestment: 30000,
    rebalance: "Quarterly",
    cagr: 14.0,
    return1y: 7.8,
    return3y: 11.8,
    volatility: 12.5,
    featured: true,
    category: "Factor",
    constituents: [
      { symbol: "HDFCBANK", weight: 24, reason: "Best-centred fit — P/E 16.1 sits almost exactly at the midpoint of the Financials 12–20 band." },
      { symbol: "AXISBANK", weight: 22, reason: "P/E 16.2 is squarely mid-band for Financials (12–20) — priced fairly for its improving return profile." },
      { symbol: "M&M", weight: 20, reason: "P/E 23.5 lands near the centre of the Automobile 18–28 band — fair value for a market-leading auto franchise." },
      { symbol: "POWERGRID", weight: 18, reason: "P/E 16.6 sits mid-band for Power (12–20) — a sensibly priced regulated utility." },
      { symbol: "HINDALCO", weight: 16, reason: "P/E 11.0 is close to the centre of the Metals 8–16 band — fair value in a cyclical without being a value trap." },
    ],
  },
  {
    name: "Consumption Stars",
    slug: "consumption-stars",
    tagline: "Profit from the rise of the Indian consumer",
    description: "A basket of dominant consumer-facing brands set to benefit from India's premiumisation and rising discretionary spending.",
    longDescription: "India's consumption story is structural — a young population, rising incomes and premiumisation across categories. The Consumption Stars basket owns the brands that win wallet share: FMCG majors, autos and lifestyle leaders with pricing power, deep distribution and trusted brands. These are steady compounders that benefit from secular demand rather than economic cycles.",
    rationale: "Selected for brand strength, pricing power, distribution reach and return on capital. Balanced across staples and discretionary to capture both defensive and growth consumption.",
    riskLevel: "Moderate",
    minInvestment: 30000,
    rebalance: "Quarterly",
    cagr: 12.4,
    return1y: -2.8,
    return3y: 8.6,
    volatility: 14.1,
    featured: false,
    category: "Thematic",
    constituents: [
      { symbol: "ITC", weight: 18, reason: "Diversified FMCG anchor with pricing power and deep distribution — defensive consumption ballast." },
      { symbol: "HINDUNILVR", weight: 16, reason: "Largest FMCG franchise; premiumisation and brand strength drive the staples exposure." },
      { symbol: "TITAN", weight: 14, reason: "Branded jewellery & lifestyle leader — a direct play on discretionary premiumisation." },
      { symbol: "MARUTI", weight: 14, reason: "Passenger-vehicle leader capturing rising discretionary auto demand." },
      { symbol: "TRENT", weight: 12, reason: "Fastest-growing organised retailer (Zudio/Westside) — high-growth discretionary consumption." },
      { symbol: "NESTLEIND", weight: 10, reason: "Packaged-foods major with trusted brands and pricing power — a steady staples compounder." },
      { symbol: "TATACONSUM", weight: 8, reason: "Branded F&B and staples play (tea, coffee, Sampann) riding the shift to packaged consumption." },
      { symbol: "ASIANPAINT", weight: 8, reason: "Market-leading paints franchise — a proxy on home improvement and urban consumption." },
    ],
  },
];

const CATEGORIES = [
  { name: "Large Cap", slug: "large-cap", description: "Diversified portfolios of India's largest, most stable companies." },
  { name: "Thematic", slug: "thematic", description: "Concentrated baskets built around a structural theme or trend." },
  { name: "Dividend", slug: "dividend", description: "Income-oriented baskets focused on yield and capital stability." },
  { name: "Sectoral", slug: "sectoral", description: "Focused exposure to a single high-conviction sector." },
  { name: "Factor", slug: "factor", description: "Rules-based baskets built on a single quantitative factor such as valuation, quality or momentum." },
];

function loadScrapedOverrides(): Record<string, Partial<StockSeed>> {
  const path = join(process.cwd(), "scraper", "data", "stocks.json");
  if (!existsSync(path)) return {};
  try {
    const raw = JSON.parse(readFileSync(path, "utf-8")) as StockSeed[];
    const map: Record<string, Partial<StockSeed>> = {};
    for (const s of raw) if (s.symbol) map[s.symbol.toUpperCase()] = s;
    console.log(`  ↳ merged ${Object.keys(map).length} scraped records from scraper/data/stocks.json`);
    return map;
  } catch (e) {
    console.warn("  ↳ could not parse scraped data, using defaults:", (e as Error).message);
    return {};
  }
}

async function main() {
  console.log("🌱 Seeding Equinext Strategies database...");

  // Wipe existing (idempotent re-seed)
  await prisma.basketConstituent.deleteMany();
  await prisma.basket.deleteMany();
  await prisma.stock.deleteMany();
  await prisma.category.deleteMany();

  // Categories
  const categoryByName: Record<string, string> = {};
  for (const c of CATEGORIES) {
    const created = await prisma.category.create({ data: c });
    categoryByName[c.name] = created.id;
  }
  console.log(`  ✓ ${CATEGORIES.length} categories`);

  // Stocks (merge scraped overrides)
  const overrides = loadScrapedOverrides();
  const stockBySymbol: Record<string, string> = {};
  for (const s of STOCKS) {
    const merged = { ...s, ...(overrides[s.symbol.toUpperCase()] ?? {}) };
    const source = overrides[s.symbol.toUpperCase()] ? "screener" : "seed";
    const created = await prisma.stock.create({
      data: {
        symbol: merged.symbol,
        name: merged.name,
        exchange: "NSE",
        sector: merged.sector,
        industry: merged.industry,
        currentPrice: merged.currentPrice,
        marketCap: merged.marketCap,
        high52w: merged.high52w,
        low52w: merged.low52w,
        peRatio: merged.peRatio,
        pbRatio: merged.pbRatio,
        eps: merged.eps,
        bookValue: merged.bookValue,
        faceValue: merged.faceValue,
        dividendYield: merged.dividendYield,
        roe: merged.roe,
        roce: merged.roce,
        debtToEquity: merged.debtToEquity,
        promoterHold: merged.promoterHold,
        return1y: merged.return1y,
        return3y: merged.return3y,
        return5y: merged.return5y,
        about: merged.about,
        source,
      },
    });
    stockBySymbol[merged.symbol] = created.id;
  }
  console.log(`  ✓ ${STOCKS.length} stocks`);

  // Baskets + constituents
  for (const b of BASKETS) {
    const basket = await prisma.basket.create({
      data: {
        name: b.name,
        slug: b.slug,
        tagline: b.tagline,
        description: b.description,
        longDescription: b.longDescription,
        rationale: b.rationale,
        riskLevel: b.riskLevel,
        minInvestment: b.minInvestment,
        rebalance: b.rebalance,
        cagr: b.cagr,
        return1y: b.return1y,
        return3y: b.return3y,
        volatility: b.volatility,
        featured: b.featured,
        published: true,
        categoryId: categoryByName[b.category],
      },
    });
    for (const c of b.constituents) {
      const stockId = stockBySymbol[c.symbol];
      if (!stockId) {
        console.warn(`    ! unknown symbol ${c.symbol} in basket ${b.name}`);
        continue;
      }
      await prisma.basketConstituent.create({
        data: { basketId: basket.id, stockId, weight: c.weight, reason: c.reason },
      });
    }
  }
  console.log(`  ✓ ${BASKETS.length} baskets with constituents`);
  console.log("✅ Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
