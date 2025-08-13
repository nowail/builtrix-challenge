# Builtrix Challenge – Full Stack (React + FastAPI + Postgres)

A comprehensive energy consumption dashboard that implements all requirements from the challenge: authentication, interactive visualizations, multi-building comparisons, and advanced data analytics.

## 🚀 Quick Start

```bash
# Clone and setup
git clone <repository-url>
cd builtrix-challenge

# Start all services
docker compose up --build
```

**Access the application:**
- **Frontend Dashboard**: http://localhost:5173
- **Backend API & Docs**: http://localhost:8000/docs

## 🔐 Authentication

- **Mock Login**: Any email + password combination works
- **Persistent Sessions**: Login state persists across page refreshes
- **JWT Tokens**: Secure token-based authentication with 12-hour expiration
- **Auto Logout**: Automatic logout on token expiration

## 📊 Dashboard Features

### 🏢 Multi-Building Views
- **"All Buildings" Mode**: Compare energy consumption across all buildings simultaneously
  - Monthly: Grouped bar chart with distinct colors per building
  - Daily: Grouped bar chart for selected month
  - Hourly: Multi-line chart for selected day
- **Single Building Mode**: Detailed analysis for individual buildings
  - Monthly: Single bar chart with drill-down capability
  - Daily: Interactive heatmap with week numbers
  - 15-minute: High-resolution time series

### 🎨 Enhanced Visualizations

#### **Interactive Heatmap**
- **Week Numbers**: ISO week numbers displayed on top
- **Color Palette**: Green → Yellow → Orange → Red intensity scale
- **Hover Effects**: Scale and highlight on hover
- **Click Actions**: Drill down to 15-minute data
- **Responsive**: Adapts to different screen sizes

#### **Multi-Series Charts**
- **Automatic Colors**: Recharts assigns distinct colors to each building
- **Building Names**: Shows actual building names instead of CPE codes
- **Interactive Legends**: Click to show/hide series
- **Tooltips**: Detailed information on hover

### 📱 Mobile Responsiveness
- **Stacked Layout**: Widgets stack vertically on mobile devices
- **Touch-Friendly**: Optimized for touch interactions
- **Responsive Charts**: Charts scale appropriately
- **Mobile Navigation**: Sidebar adapts to mobile view

## 🗄️ Data Architecture

### **Database Schema**
```sql
-- Building metadata
buildings (cpe, name, fulladdress, lat, lon, totalarea)

-- 15-minute energy readings
readings_15m (cpe, ts_utc, active_kwh)

-- Hourly energy source breakdown
energy_mix_hourly (ts_utc, renewable*, nonrenewable*, hydropumpedstorage, unknown)
```

### **Data Processing Pipeline**
1. **ETL Process**: CSV files loaded into PostgreSQL on startup
2. **Aggregation**: 15-minute data aggregated to hourly/daily/monthly
3. **Energy Breakdown**: Hourly consumption multiplied by energy mix percentages
4. **Real-time Queries**: Optimized SQL with proper indexing

### **Performance Optimizations**
- **Database Indexes**: Optimized for time-series queries
- **Chunked Loading**: Large datasets loaded in chunks
- **Caching**: Efficient data caching and reuse
- **Lazy Loading**: Data loaded on-demand

## 🔧 Technical Stack

### **Backend (FastAPI)**
- **Framework**: FastAPI with async/await
- **Database**: PostgreSQL with SQLAlchemy ORM
- **Authentication**: JWT tokens with python-jose
- **Data Processing**: Pandas for ETL operations
- **API Documentation**: Auto-generated Swagger UI

### **Frontend (React)**
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development
- **Charts**: Recharts for interactive visualizations
- **Maps**: Leaflet for building location display
- **Styling**: CSS with responsive design

### **Infrastructure**
- **Containerization**: Docker Compose
- **Database**: PostgreSQL 15
- **Development**: Hot reload for both frontend and backend

## 📈 API Endpoints

### **Authentication**
```http
POST /auth/login
GET /profile
```

### **Data Retrieval**
```http
GET /buildings                    # Building metadata
GET /charts/monthly               # Monthly aggregation
GET /charts/daily                 # Daily aggregation  
GET /charts/quarterhour           # 15-minute data
GET /charts/breakdown             # Energy source breakdown
```

### **Multi-Building Endpoints**
```http
GET /charts/monthly_multi         # Monthly data for all buildings
GET /charts/daily_multi           # Daily data for all buildings
GET /charts/hourly_multi          # Hourly data for all buildings
```

### **Filters**
```http
GET /filters/years                # Available years
```

## 🎯 Key Interactions

### **Drill-Down Navigation**
1. **Click Month** → Filters daily chart to that month
2. **Click Day** → Filters 15-minute chart to that day
3. **Click Building** → Filters all charts to that building
4. **Switch to "All"** → Shows multi-building comparisons

## 📁 Project Structure

```
builtrix-challenge/
├── backend/
│   ├── app/
│   │   ├── routers/          # API endpoints
│   │   ├── services/         # Business logic
│   │   ├── models.py         # Database models
│   │   └── main.py           # FastAPI app
│   ├── data/                 # CSV datasets
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom hooks
│   │   └── api/             # API client
│   └── package.json
└── docker-compose.yml
```

## 🚀 Deployment

### **Production Setup**
```bash
# Build production images
docker compose -f docker-compose.prod.yml up --build

# Environment variables
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_SECRET=your-secret-key
CORS_ORIGINS=https://yourdomain.com
```

### **Development**
```bash
# Start development environment
docker compose up --build

# View logs
docker compose logs -f

# Restart services
docker compose restart backend frontend
```

## 🔍 Data Sources

### **Required CSV Files**
Place these files in `backend/data/`:

1. **metadata.csv** - Building information
   - Columns: cpe, lat, lon, totalarea, name, fulladdress

2. **smart_meter.csv** - 15-minute energy readings
   - Columns: cpe, timestamp, active_energy

3. **energy_source_breakdown.csv** - Hourly energy mix
   - Columns: timestamp, renewable*, nonrenewable*, hydropumpedstorage, unknown

### **Data Processing**
- **ETL**: Automatic loading on first startup
- **Validation**: Data integrity checks
- **Indexing**: Performance optimization
- **Caching**: Efficient query caching

## 🎨 Customization

### **Styling**
- **Theme**: Dark theme with blue accent colors
- **Responsive**: Mobile-first design approach
- **Accessibility**: WCAG compliant color contrasts
- **Customization**: Easy to modify via CSS variables

### **Charts**
- **Color Schemes**: Automatic color assignment
- **Interactions**: Hover, click, and zoom capabilities
- **Export**: Chart data export functionality
- **Responsive**: Charts adapt to container size

## 🐛 Troubleshooting

### **Common Issues**
1. **Database Connection**: Ensure PostgreSQL is running
2. **CORS Errors**: Check CORS_ORIGINS configuration
3. **Data Loading**: Verify CSV files are in correct location
4. **Port Conflicts**: Ensure ports 5173 and 8000 are available

### **Logs**
```bash
# View backend logs
docker compose logs backend

# View frontend logs  
docker compose logs frontend

# View database logs
docker compose logs db
```

## 📝 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

---

**Built with ❤️ using modern web technologies for optimal performance and user experience.**
