document.addEventListener('DOMContentLoaded', () => {
  // ==================== PRESENTATION LOGIC ====================
  const slides = document.querySelectorAll('.slide');
  const totalSlides = slides.length;
  let currentSlide = 0;

  // HUD Elements
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const slideNum = document.getElementById('slide-num');
  const progressFill = document.querySelector('.progress-bar-fill');
  const fullscreenBtn = document.getElementById('fullscreen-btn');

  // TOC Elements
  const menuBtn = document.getElementById('menu-btn');
  const closeBtn = document.getElementById('toc-close-btn');
  const tocDrawer = document.getElementById('toc-drawer');
  const tocItems = document.querySelectorAll('.toc-item');

  // Quick Dot Elements
  const quickDots = document.querySelectorAll('.dot-nav-item');

  // Initialize presentation state
  function updateHUD() {
    if (prevBtn) prevBtn.disabled = currentSlide === 0;
    if (nextBtn) nextBtn.disabled = currentSlide === totalSlides - 1;

    if (slideNum) {
      const slideNumberText = String(currentSlide + 1).padStart(2, '0');
      const totalSlidesText = String(totalSlides).padStart(2, '0');
      slideNum.innerHTML = `${slideNumberText} <span>/ ${totalSlidesText}</span>`;
    }

    if (progressFill) {
      const percent = ((currentSlide + 1) / totalSlides) * 100;
      progressFill.style.width = `${percent}%`;
    }

    quickDots.forEach((dot, idx) => {
      if (idx === currentSlide) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    tocItems.forEach((item, idx) => {
      item.classList.remove('active', 'odisha-toc-active');
      if (idx === currentSlide) {
        item.classList.add('active');
        if (currentSlide >= 5) {
          item.classList.add('odisha-toc-active');
        }
      }
    });
  }

  function goToSlide(index) {
    if (index < 0 || index >= totalSlides) return;
    slides[currentSlide].classList.remove('active');
    currentSlide = index;
    slides[currentSlide].classList.add('active');
    updateHUD();
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

  document.addEventListener('keydown', (e) => {
    const activeSection = document.querySelector('.nav-tab.active');
    if (!activeSection || activeSection.getAttribute('data-target') !== 'presentation') return;

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
      e.preventDefault();
      goToSlide(currentSlide + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      goToSlide(currentSlide - 1);
    } else if (e.key === 'Escape') {
      if (tocDrawer && tocDrawer.classList.contains('open')) {
        tocDrawer.classList.remove('open');
      }
    }
  });

  const startBtn = document.getElementById('start-btn');
  if (startBtn) {
    startBtn.addEventListener('click', () => goToSlide(1));
  }

  quickDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const slideIndex = parseInt(dot.getAttribute('data-slide'));
      goToSlide(slideIndex);
    });
  });

  tocItems.forEach((item) => {
    item.addEventListener('click', () => {
      const slideIndex = parseInt(item.getAttribute('data-slide'));
      goToSlide(slideIndex);
      if (tocDrawer) tocDrawer.classList.remove('open');
    });
  });

  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      if (tocDrawer) tocDrawer.classList.add('open');
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (tocDrawer) tocDrawer.classList.remove('open');
    });
  }

  document.addEventListener('click', (e) => {
    if (tocDrawer && tocDrawer.classList.contains('open') && 
        !tocDrawer.contains(e.target) && 
        (menuBtn && !menuBtn.contains(e.target))) {
      tocDrawer.classList.remove('open');
    }
  });

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
          console.error(`Error attempting to enable fullscreen: ${err.message}`);
        });
        fullscreenBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7"/>
          </svg> Exit Fullscreen`;
      } else {
        document.exitFullscreen();
        fullscreenBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3M10 21V10H21"/>
          </svg> Fullscreen`;
      }
    });
  }

  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && fullscreenBtn) {
      fullscreenBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3M10 21V10H21"/>
        </svg> Fullscreen`;
    }
  });

  let touchStartX = 0;
  let touchEndX = 0;

  document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, false);

  document.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const activeSection = document.querySelector('.nav-tab.active');
    if (activeSection && activeSection.getAttribute('data-target') === 'presentation') {
      handleSwipe();
    }
  }, false);

  function handleSwipe() {
    const swipeThreshold = 50;
    if (touchEndX < touchStartX - swipeThreshold) {
      goToSlide(currentSlide + 1);
    } else if (touchEndX > touchStartX + swipeThreshold) {
      goToSlide(currentSlide - 1);
    }
  }

  const tabContainers = document.querySelectorAll('[data-widget="tab-toggle"]');
  tabContainers.forEach(container => {
    const buttons = container.querySelectorAll('.tab-btn');
    const panes = container.querySelectorAll('.tab-pane');
    const indicator = container.querySelector('.tab-indicator');

    buttons.forEach((btn, index) => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        panes.forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        panes[index].classList.add('active');
        if (indicator) {
          indicator.style.width = `${btn.offsetWidth}px`;
          indicator.style.transform = `translateX(${btn.offsetLeft - 4}px)`;
        }
      });
    });

    setTimeout(() => {
      const activeBtn = container.querySelector('.tab-btn.active');
      if (activeBtn && indicator) {
        indicator.style.width = `${activeBtn.offsetWidth}px`;
        indicator.style.transform = `translateX(${activeBtn.offsetLeft - 4}px)`;
      }
    }, 100);
  });

  updateHUD();


  // ==================== NAVIGATION TAB SWITCHING ====================
  const navTabs = document.querySelectorAll('.nav-tab');
  const presentationContainer = document.querySelector('.presentation-container');
  const catalogueContainer = document.getElementById('catalogue-container');
  const plannerContainer = document.getElementById('planner-container');

  navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-target');

      navTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      if (target === 'presentation') {
        presentationContainer.style.display = 'flex';
        catalogueContainer.style.display = 'none';
        plannerContainer.style.display = 'none';
        setTimeout(() => { presentationContainer.style.opacity = '1'; }, 50);
      } else if (target === 'catalogue') {
        presentationContainer.style.display = 'none';
        catalogueContainer.style.display = 'block';
        plannerContainer.style.display = 'none';
        setTimeout(() => { catalogueContainer.style.opacity = '1'; }, 50);
      } else if (target === 'planner') {
        presentationContainer.style.display = 'none';
        catalogueContainer.style.display = 'none';
        plannerContainer.style.display = 'block';
        setTimeout(() => { plannerContainer.style.opacity = '1'; }, 50);
      }
    });
  });


  // ==================== INDIA PLACES DATABASE ====================
  const placesDatabase = [
    {
      name: "Andhra Pradesh",
      capital: "Amaravati",
      zone: "south",
      category: "spiritual",
      description: "Home of Tirupati, scenic valleys, and long coasts.",
      places: [
        { name: "Tirupati", desc: "World-famous hilltop temple of Lord Venkateswara.", bestTime: "September to February", food: "Tirupati Laddu & Pulihora" },
        { name: "Araku Valley", desc: "A scenic coffee-plantation hill station with tribal museums.", bestTime: "October to March", food: "Araku Organic Coffee" }
      ]
    },
    {
      name: "Arunachal Pradesh",
      capital: "Itanagar",
      zone: "northeast",
      category: "nature",
      description: "Wild dawn-lit mountains and old Buddhist monasteries.",
      places: [
        { name: "Tawang", desc: "Home to India's largest monastery and Sela Pass.", bestTime: "March to October", food: "Thukpa & Momos" },
        { name: "Ziro Valley", desc: "Beautiful pine forests and Apatani tribal culture.", bestTime: "April to September", food: "Smoked Bamboo Pork" }
      ]
    },
    {
      name: "Assam",
      capital: "Dispur",
      zone: "northeast",
      category: "adventure",
      description: "Famous for tea gardens, river islands, and wild rhinos.",
      places: [
        { name: "Kaziranga", desc: "Forest sanctuary of the Great Indian One-horned Rhino.", bestTime: "November to April", food: "Assamese Fish Curry" },
        { name: "Majuli", desc: "The world's largest fresh river island, full of sattras.", bestTime: "October to March", food: "Komol Saul Soft Rice" }
      ]
    },
    {
      name: "Bihar",
      capital: "Patna",
      zone: "east",
      category: "heritage",
      description: "The historic root of Buddhism and Maurya history.",
      places: [
        { name: "Bodh Gaya", desc: "Where Lord Buddha attained enlightenment under the Bodhi tree.", bestTime: "October to March", food: "Litti Chokha" },
        { name: "Nalanda", desc: "The ancient ruins of the world's first great university.", bestTime: "October to March", food: "Khaja Sweet" }
      ]
    },
    {
      name: "Chhattisgarh",
      capital: "Raipur",
      zone: "central",
      category: "nature",
      description: "The land of green forests, waterfalls, and ancient temples.",
      places: [
        { name: "Chitrakote Falls", desc: "The wide 'Niagara of India' on Indravati river.", bestTime: "July to October", food: "Chila & Mutia" },
        { name: "Bastar", desc: "Rich tribal culture, handicrafts, and dense forests.", bestTime: "October to March", food: "Mahua Drink & Bamboo Shoots" }
      ]
    },
    {
      name: "Goa",
      capital: "Panaji",
      zone: "west",
      category: "beaches",
      description: "Vibrant beach state, famous for nightlife and colonial history.",
      places: [
        { name: "Calangute Beach", desc: "The 'Queen of Beaches' with water sports and shacks.", bestTime: "November to February", food: "Bebinca & Fish Curry Rice" },
        { name: "Old Goa", desc: "Grand Portuguese churches like Basilica of Bom Jesus.", bestTime: "October to March", food: "Feni & Vindaloo" }
      ]
    },
    {
      name: "Gujarat",
      capital: "Gandhinagar",
      zone: "west",
      category: "heritage",
      description: "Rich heritage, white desert, and Asiatic lions.",
      places: [
        { name: "Rann of Kutch", desc: "Salt marsh desert hosting the colourful Rann Utsav.", bestTime: "November to February", food: "Gujarati Thali & Dhokla" },
        { name: "Gir Forest", desc: "The sole home of the wild Asiatic Lions.", bestTime: "December to March", food: "Fafda Jalebi" }
      ]
    },
    {
      name: "Haryana",
      capital: "Chandigarh",
      zone: "north",
      category: "heritage",
      description: "Historic land of Mahabharata and green agriculture.",
      places: [
        { name: "Kurukshetra", desc: "The epic battlefield of Mahabharata and sacred tanks.", bestTime: "October to March", food: "Bajra Khichri & Kadhi" },
        { name: "Sultanpur Park", desc: "Bird sanctuary hosting migratory winter birds.", bestTime: "November to February", food: "Fresh Makhan & Roti" }
      ]
    },
    {
      name: "Himachal Pradesh",
      capital: "Shimla",
      zone: "north",
      category: "nature",
      description: "Snow-covered peaks, valleys, and colonial hill stations.",
      places: [
        { name: "Manali", desc: "High mountain resort town for skiing and trekking.", bestTime: "October to June", food: "Siddu & Trout Fish" },
        { name: "Shimla", desc: "Summer capital of British India with the Mall Road.", bestTime: "March to June", food: "Chha Gosht" }
      ]
    },
    {
      name: "Jharkhand",
      capital: "Ranchi",
      zone: "east",
      category: "nature",
      description: "Rich mineral lands, dense forests, and holy hills.",
      places: [
        { name: "Deoghar", desc: "Home to Baidyanath Temple, one of the 12 Jyotirlingas.", bestTime: "October to March", food: "Duska & Tilkut" },
        { name: "Netarhat", desc: "The 'Queen of Chotanagpur' with gorgeous sunrises.", bestTime: "November to April", food: "Madua Roti" }
      ]
    },
    {
      name: "Karnataka",
      capital: "Bengaluru",
      zone: "south",
      category: "heritage",
      description: "Famed for Hampi ruins, palace cities, and tech hubs.",
      places: [
        { name: "Hampi", desc: "UNESCO site featuring ruins of the Vijayanagara Empire.", bestTime: "October to March", food: "Bisi Bele Bath & Dosa" },
        { name: "Coorg", desc: "Misty hills filled with coffee and cardamom plantations.", bestTime: "October to May", food: "Pandhi Curry (Pork)" }
      ]
    },
    {
      name: "Kerala",
      capital: "Thiruvananthapuram",
      zone: "south",
      category: "beaches",
      description: "God's Own Country, famed for backwaters and coconut trees.",
      places: [
        { name: "Alleppey", desc: "Houseboat cruises along beautiful palm-fringed backwaters.", bestTime: "September to March", food: "Karimeen Pollichathu & Idiyappam" },
        { name: "Munnar", desc: "Lush green hill station with endless tea plantations.", bestTime: "October to May", food: "Malabar Parotta & Beef Fry" }
      ]
    },
    {
      name: "Madhya Pradesh",
      capital: "Bhopal",
      zone: "central",
      category: "heritage",
      description: "The heart of India, rich in temples and tiger reserves.",
      places: [
        { name: "Khajuraho", desc: "UNESCO temples famous for exquisite stone carvings.", bestTime: "October to March", food: "Bhutte Ka Kees" },
        { name: "Kanha Park", desc: "Sleek sal forests that inspired The Jungle Book.", bestTime: "November to May", food: "Dal Bafla" }
      ]
    },
    {
      name: "Maharashtra",
      capital: "Mumbai",
      zone: "west",
      category: "heritage",
      description: "Gateway of India, Ellora caves, and Konkan beaches.",
      places: [
        { name: "Ajanta & Ellora", desc: "Ancient rock-cut caves carved with paintings and shrines.", bestTime: "November to March", food: "Puran Poli & Misal Pav" },
        { name: "Mumbai", desc: "Bustling capital with colonial arches and Marine Drive.", bestTime: "October to April", food: "Vada Pav & Bhel Puri" }
      ]
    },
    {
      name: "Manipur",
      capital: "Imphal",
      zone: "northeast",
      category: "nature",
      description: "Land of floating lake islands and beautiful dances.",
      places: [
        { name: "Loktak Lake", desc: "Famous fresh water lake with floating circular islands (Phumdis).", bestTime: "October to April", food: "Eromba & Kangshoi" }
      ]
    },
    {
      name: "Meghalaya",
      capital: "Shillong",
      zone: "northeast",
      category: "nature",
      description: "The abode of clouds, living root bridges, and heavy rain.",
      places: [
        { name: "Cherrapunji", desc: "Among the wettest places on earth, with living root bridges.", bestTime: "October to May", food: "Jadoh & Dohneiiong" },
        { name: "Mawlynnong", desc: "Awarded as Asia's cleanest village, a green paradise.", bestTime: "October to April", food: "Local Tribal Stew" }
      ]
    },
    {
      name: "Mizoram",
      capital: "Aizawl",
      zone: "northeast",
      category: "nature",
      description: "High rolling hills, bamboo forests, and warm culture.",
      places: [
        { name: "Aizawl", desc: "Mizo capital perched on ridge slopes, scenic and calm.", bestTime: "November to March", food: "Bai Stew & Vawksa Rep" }
      ]
    },
    {
      name: "Nagaland",
      capital: "Kohima",
      zone: "northeast",
      category: "adventure",
      description: "The land of tribes, Hornbill Festival, and pristine valleys.",
      places: [
        { name: "Kohima", desc: "Scenic mountain town hosting the Hornbill Festival.", bestTime: "October to May", food: "Galho Rice & Smoked Pork" },
        { name: "Dzukou Valley", desc: "A gorgeous green valley on the border, popular for trekking.", bestTime: "June to September", food: "Boiled Vegetables with Bamboo shoot" }
      ]
    },
    {
      name: "Odisha",
      capital: "Bhubaneswar",
      zone: "east",
      category: "spiritual",
      description: "Land of the Sun Temple, Puri beach, and classical arts.",
      places: [
        { name: "Konark Sun Temple", desc: "13th-century stone temple shaped as a giant solar chariot.", bestTime: "November to February", food: "Chhena Poda Sweet" },
        { name: "Puri Jagannath", desc: "Holy Char Dham temple, famous for the annual Rath Yatra.", bestTime: "November to February", food: "Mahaprasad & Abadha" },
        { name: "Chilika Lake", desc: "Asia's largest brackish lagoon, hosting dolphins and birds.", bestTime: "November to February", food: "Chilika Crab & Prawn Curry" }
      ]
    },
    {
      name: "Punjab",
      capital: "Chandigarh",
      zone: "north",
      category: "spiritual",
      description: "Land of the five rivers, Golden Temple, and bhangra beats.",
      places: [
        { name: "Golden Temple", desc: "Sikh spiritual center in Amritsar, welcoming all visitors.", bestTime: "October to March", food: "Amritsari Kulcha & Langar Meal" },
        { name: "Wagah Border", desc: "Daily military beating retreat ceremony at the border.", bestTime: "October to March", food: "Lassi & Sarson Ka Saag" }
      ]
    },
    {
      name: "Rajasthan",
      capital: "Jaipur",
      zone: "west",
      category: "heritage",
      description: "The royal desert state, filled with forts, palaces, and camels.",
      places: [
        { name: "Jaipur", desc: "The Pink City, featuring Hawa Mahal and Amer Fort.", bestTime: "November to March", food: "Dal Baati Churma" },
        { name: "Udaipur", desc: "The Lake City, with grand palaces reflecting on waters.", bestTime: "October to March", food: "Laal Maas & Ker Sangri" },
        { name: "Jaisalmer", desc: "The Golden City, with desert sand dune camps.", bestTime: "November to February", food: "Gatte Ki Sabzi" }
      ]
    },
    {
      name: "Sikkim",
      capital: "Gangtok",
      zone: "northeast",
      category: "nature",
      description: "Beautiful Himalayan peaks, monasteries, and organic valleys.",
      places: [
        { name: "Gangtok", desc: "Clean, scenic capital with views of Mount Kanchenjunga.", bestTime: "March to May & October to December", food: "Momos & Phagshapa" },
        { name: "Nathula Pass", desc: "Ancient Silk Road pass on the Indo-China border.", bestTime: "May to October", food: "Hot Butter Tea" }
      ]
    },
    {
      name: "Tamil Nadu",
      capital: "Chennai",
      zone: "south",
      category: "spiritual",
      description: "Gateway of Dravidian temples, Gopurams, and beaches.",
      places: [
        { name: "Madurai", desc: "Temple town home to the massive Meenakshi Gopuram.", bestTime: "October to March", food: "Idli & Jigarthanda Drink" },
        { name: "Ooty", desc: "Beautiful Queen of Hill Stations in the Nilgiri hills.", bestTime: "March to June", food: "Ooty Varkey & Chocolates" }
      ]
    },
    {
      name: "Telangana",
      capital: "Hyderabad",
      zone: "south",
      category: "heritage",
      description: "Famed for Hyderabad Biryani, Charminar, and pearls.",
      places: [
        { name: "Hyderabad", desc: "Bustling capital combining Charminar with modern tech.", bestTime: "October to March", food: "Hyderabadi Haleem & Biryani" }
      ]
    },
    {
      name: "Tripura",
      capital: "Agartala",
      zone: "northeast",
      category: "spiritual",
      description: "Ancient rock carvings, palaces, and green hills.",
      places: [
        { name: "Unakoti", desc: "Unique hillside site with massive 8th-century stone carvings.", bestTime: "October to March", food: "Mui Borok Fish" }
      ]
    },
    {
      name: "Uttar Pradesh",
      capital: "Lucknow",
      zone: "north",
      category: "heritage",
      description: "Home of Taj Mahal, sacred Ganga ghats, and royal cuisine.",
      places: [
        { name: "Agra Taj Mahal", desc: "The legendary white marble monument of eternal love.", bestTime: "October to March", food: "Petha Sweet & Mughlai Biryani" },
        { name: "Varanasi", desc: "One of the oldest living cities, with spiritual Ganga ghats.", bestTime: "October to March", food: "Kachori Sabzi & Banarasi Paan" }
      ]
    },
    {
      name: "Uttarakhand",
      capital: "Dehradun",
      zone: "north",
      category: "nature",
      description: "The land of gods, offering rafting, temples, and yoga.",
      places: [
        { name: "Rishikesh", desc: "Global capital of Yoga, perched along the Ganga river.", bestTime: "September to April", food: "Aloo Puri & Herbal Tea" },
        { name: "Nainital", desc: "A charming hill station built around a pear-shaped lake.", bestTime: "March to June", food: "Bal Mithai Sweet" }
      ]
    },
    {
      name: "West Bengal",
      capital: "Kolkata",
      zone: "east",
      category: "heritage",
      description: "Cultural hub, colonial monuments, and delta forests.",
      places: [
        { name: "Darjeeling", desc: "Himalayan hill town famous for tea and toy train rides.", bestTime: "October to December & March to May", food: "Darjeeling Tea & Momos" },
        { name: "Sundarbans", desc: "Largest mangrove forest, home to the Royal Bengal Tigers.", bestTime: "November to February", food: "Sweet Curd (Misti Doi) & Fish Curry" }
      ]
    },
    {
      name: "Andaman & Nicobar",
      capital: "Port Blair",
      zone: "ut",
      category: "beaches",
      description: "Pristine islands, coral reefs, and colonial heritage.",
      places: [
        { name: "Havelock Island", desc: "Radhanagar Beach, rated among Asia's best beaches.", bestTime: "November to May", food: "Seafood Platter" },
        { name: "Port Blair", desc: "Historical cellular jail memorial and sound show.", bestTime: "October to May", food: "Coconut water" }
      ]
    },
    {
      name: "Chandigarh",
      capital: "Chandigarh",
      zone: "ut",
      category: "nature",
      description: "India's neatest planned city, famous for gardens.",
      places: [
        { name: "Rock Garden", desc: "Unique outdoor exhibition of sculptures made of scrap.", bestTime: "October to March", food: "Chole Bhature" }
      ]
    },
    {
      name: "Dadra & Nagar Haveli and Daman & Diu",
      capital: "Daman",
      zone: "ut",
      category: "beaches",
      description: "Quiet coastal forts and green river countrysides.",
      places: [
        { name: "Devka Beach", desc: "Rocky beach with clean breeze and old Portuguese forts.", bestTime: "October to March", food: "Val Ni Dal" }
      ]
    },
    {
      name: "Delhi",
      capital: "New Delhi",
      zone: "ut",
      category: "heritage",
      description: "Historic heart of India, rich in monuments and food.",
      places: [
        { name: "Red Fort", desc: "The grand sandstone fortress of Mughal Emperors.", bestTime: "October to March", food: "Butter Chicken & Paranthas" },
        { name: "Qutub Minar", desc: "Soaring 73-meter brick minaret built in 1193.", bestTime: "October to March", food: "Dahi Bhalla" }
      ]
    },
    {
      name: "Jammu & Kashmir",
      capital: "Srinagar",
      zone: "ut",
      category: "nature",
      description: "Paradise on earth, offering lakes, Shikaras, and snow.",
      places: [
        { name: "Srinagar", desc: "Beautiful Shikara boat rides on the quiet Dal Lake.", bestTime: "April to October", food: "Rogan Josh & Kahwa Tea" },
        { name: "Gulmarg", desc: "Famous ski resort town with the world's highest gondola.", bestTime: "December to March", food: "Yakhni Mutton" }
      ]
    },
    {
      name: "Ladakh",
      capital: "Leh",
      zone: "ut",
      category: "nature",
      description: "The land of high passes, blue lakes, and cold deserts.",
      places: [
        { name: "Pangong Lake", desc: "A deep blue high-altitude salt lake stretching to Tibet.", bestTime: "June to September", food: "Skyu & Butter Tea" },
        { name: "Leh Palace", desc: "Historic 9-storey palace offering panoramic mountain views.", bestTime: "June to September", food: "Mokthuk Stew" }
      ]
    },
    {
      name: "Lakshadweep",
      capital: "Kavaratti",
      zone: "ut",
      category: "beaches",
      description: "Quiet coral islands, crystal lagoons, and palm groves.",
      places: [
        { name: "Bangaram Island", desc: "Teal lagoon waters with white coral sand beaches.", bestTime: "October to May", food: "Coconut Fried Tuna" }
      ]
    },
    {
      name: "Puducherry",
      capital: "Puducherry",
      zone: "ut",
      category: "beaches",
      description: "French colonial quarters and quiet spiritual ashrams.",
      places: [
        { name: "French Quarter", desc: "Yellow colonial villas, boutiques, and seaside cafes.", bestTime: "October to March", food: "French Croissants & Seafood" }
      ]
    }
  ];


  // ==================== TRAVEL CATALOGUE GENERATION & CONTROLS ====================
  const statesGrid = document.getElementById('states-grid');
  const searchInput = document.getElementById('catalogue-search');
  const zoneTabs = document.querySelectorAll('.zone-tab');
  const filterTags = document.querySelectorAll('.filter-tag');

  let activeZone = 'all';
  let activeCategory = 'all';
  let searchQuery = '';

  function renderCatalogue() {
    if (!statesGrid) return;
    statesGrid.innerHTML = '';

    const filtered = placesDatabase.filter(state => {
      // Zone filter
      const matchesZone = (activeZone === 'all' || state.zone === activeZone);
      
      // Category filter
      const matchesCategory = (activeCategory === 'all' || state.category === activeCategory);

      // Search filter
      const matchesSearch = searchQuery === '' || 
        state.name.toLowerCase().includes(searchQuery) ||
        state.capital.toLowerCase().includes(searchQuery) ||
        state.places.some(p => p.name.toLowerCase().includes(searchQuery) || p.desc.toLowerCase().includes(searchQuery));

      return matchesZone && matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
      statesGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">
          <span style="font-size: 2.5rem; display: block; margin-bottom: 1rem;">🔍</span>
          <p>No destinations found matching your selection.</p>
        </div>
      `;
      return;
    }

    filtered.forEach(state => {
      const card = document.createElement('div');
      card.className = 'card-glass state-card';
      
      const placesList = state.places.map(p => p.name).join(', ');
      
      card.innerHTML = `
        <div class="state-card-content">
          <div class="state-card-header">
            <span class="region-tag region-${state.zone}">${state.zone === 'northeast' ? 'North-East' : state.zone === 'ut' ? 'UT' : state.zone}</span>
            <div class="state-card-arrow">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </div>
          </div>
          <div>
            <h3 class="state-card-title">${state.name}</h3>
            <p class="state-card-places" style="font-size: 0.85rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${placesList}</p>
          </div>
        </div>
      `;

      card.addEventListener('click', () => openStateModal(state));
      statesGrid.appendChild(card);
    });
  }

  // Search input change handler
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase();
      renderCatalogue();
    });
  }

  // Zone tabs handlers
  zoneTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      zoneTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeZone = tab.getAttribute('data-zone');
      renderCatalogue();
    });
  });

  // Filter tags handlers
  filterTags.forEach(tag => {
    tag.addEventListener('click', () => {
      filterTags.forEach(t => t.classList.remove('active'));
      tag.classList.add('active');
      activeCategory = tag.getAttribute('data-category');
      renderCatalogue();
    });
  });

  // Modal logic
  const modalOverlay = document.getElementById('state-details-modal');
  const modalClose = document.getElementById('modal-close');
  const modalDetailBody = document.getElementById('modal-detail-body');

  function openStateModal(state) {
    if (!modalOverlay || !modalDetailBody) return;

    let placesHtml = '';
    state.places.forEach(p => {
      placesHtml += `
        <div class="modal-place-item">
          <div class="modal-place-header">
            <h4 class="modal-place-name">${p.name}</h4>
          </div>
          <p class="modal-place-desc">${p.desc}</p>
          <div class="modal-place-meta">
            <span>📅 Best Season: <strong>${p.bestTime}</strong></span>
            <span>🍲 Food: <strong>${p.food}</strong></span>
          </div>
        </div>
      `;
    });

    modalDetailBody.innerHTML = `
      <span class="region-tag region-${state.zone}">${state.zone.toUpperCase()}</span>
      <h2 class="modal-state-title" style="margin-top: 0.5rem; color:#fff;">${state.name}</h2>
      <p class="modal-state-desc">${state.description}</p>
      
      <h3 style="font-family: var(--font-title); font-size: 1.5rem; margin-bottom: 1.25rem; color: #fff;">Top Places to Visit</h3>
      <div class="modal-places-section">
        ${placesHtml}
      </div>

      <button class="modal-plan-btn" id="modal-plan-btn-action">
        Plan Trip to ${state.name}
      </button>
    `;

    modalOverlay.classList.add('open');
    modalOverlay.setAttribute('aria-hidden', 'false');

    // "Plan Trip to State" button inside modal
    const planBtn = document.getElementById('modal-plan-btn-action');
    if (planBtn) {
      planBtn.addEventListener('click', () => {
        modalOverlay.classList.remove('open');
        modalOverlay.setAttribute('aria-hidden', 'true');
        
        // Go to Planner tab
        const plannerTab = document.querySelector('.nav-tab[data-target="planner"]');
        if (plannerTab) plannerTab.click();
        
        // Autofill destination
        const destinationInput = document.getElementById('planner-destination');
        if (destinationInput) {
          destinationInput.value = state.name;
        }
      });
    }
  }

  if (modalClose) {
    modalClose.addEventListener('click', () => {
      if (modalOverlay) {
        modalOverlay.classList.remove('open');
        modalOverlay.setAttribute('aria-hidden', 'true');
      }
    });
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        modalOverlay.classList.remove('open');
        modalOverlay.setAttribute('aria-hidden', 'true');
      }
    });
  }

  // Populate datalist inside Planner Destination
  const datalist = document.getElementById('destination-list');
  if (datalist) {
    placesDatabase.forEach(state => {
      const option = document.createElement('option');
      option.value = state.name;
      datalist.appendChild(option);
    });
  }

  // Render initial catalogue
  renderCatalogue();


  // ==================== AI TRIP PLANNER LOGIC ====================
  const plannerForm = document.getElementById('planner-form');
  const durationInput = document.getElementById('planner-duration');
  const durationVal = document.getElementById('duration-val');
  const plannerEmptyState = document.getElementById('planner-empty-state');
  const plannerResultsPane = document.getElementById('planner-results-pane');
  const plannerOutputContent = document.getElementById('planner-output-content');
  const itineraryRenderedTarget = document.getElementById('itinerary-rendered-target');

  // Slider change label
  if (durationInput && durationVal) {
    durationInput.addEventListener('input', (e) => {
      durationVal.innerText = `${e.target.value} Days`;
    });
  }

  // Pill selectors helper
  function setupPillSelectors(groupId) {
    const group = document.getElementById(groupId);
    if (!group) return;
    const buttons = group.querySelectorAll('.pill-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  }

  setupPillSelectors('group-type-group');
  setupPillSelectors('budget-group');
  setupPillSelectors('pace-group');

  // Generate Itinerary
  if (plannerForm) {
    plannerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const destination = document.getElementById('planner-destination').value.trim();
      const duration = parseInt(durationInput.value);
      
      const activeGroupType = document.querySelector('#group-type-group .pill-btn.active').getAttribute('data-value');
      const activeBudget = document.querySelector('#budget-group .pill-btn.active').getAttribute('data-value');
      const activePace = document.querySelector('#pace-group .pill-btn.active').getAttribute('data-value');
      const interest = document.getElementById('planner-interest').value;

      // Hide empty state and show loading typing simulation
      plannerEmptyState.style.display = 'none';
      plannerOutputContent.style.display = 'none';

      // Insert temporary typing animation container
      let loadingContainer = document.getElementById('planner-loading-anim');
      if (!loadingContainer) {
        loadingContainer = document.createElement('div');
        loadingContainer.id = 'planner-loading-anim';
        loadingContainer.className = 'planner-loading-overlay';
        plannerResultsPane.appendChild(loadingContainer);
      }
      loadingContainer.style.display = 'flex';

      // Stage 1 AI response
      loadingContainer.innerHTML = `
        <div class="chat-bubble assistant">
          <span>Greeting traveler! Let me coordinate with local tourist offices in <strong>${destination}</strong>. Designing your personalized <strong>${duration}-day</strong> trip itinerary...</span>
        </div>
        <div class="typing-indicator" style="margin-left: 1rem;">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      `;

      // Stage 2 typing animation
      setTimeout(() => {
        loadingContainer.innerHTML = `
          <div class="chat-bubble assistant">
            <span>Analyzing geography data for <strong>${destination}</strong>. Selecting optimal spots for <strong>${activeGroupType}</strong> travelers under a <strong>${activeBudget}</strong> budget...</span>
          </div>
          <div class="typing-indicator" style="margin-left: 1rem;">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
          </div>
        `;
      }, 1500);

      // Final Render Itinerary
      setTimeout(() => {
        loadingContainer.style.display = 'none';
        
        // Find state in database
        let stateData = placesDatabase.find(s => s.name.toLowerCase() === destination.toLowerCase());
        if (!stateData) {
          // Fallback state data if not found in catalog
          stateData = {
            name: destination,
            capital: "Local Hub",
            zone: "north",
            category: interest,
            description: `A beautiful region filled with unique architecture, culture, and travel spots.`,
            places: [
              { name: "Historical Downtown", desc: "The ancient heart of the city, lined with local shops, architecture, and guides.", bestTime: "Year round", food: "Traditional street platter" },
              { name: "Grand Central Gardens", desc: "Beautiful green valley with scenic lookouts and walking trails.", bestTime: "Spring and Autumn", food: "Fresh mountain juices" }
            ]
          };
        }

        buildItinerary(stateData, duration, activeGroupType, activeBudget, activePace, interest);
        
        plannerOutputContent.style.display = 'block';
      }, 3000);
    });
  }

  function buildItinerary(state, duration, group, budget, pace, interest) {
    if (!itineraryRenderedTarget) return;

    // Estimate cost based on budget & days
    let costPerDay = 2500; // mid
    if (budget === 'Budget') costPerDay = 1200;
    else if (budget === 'Luxury') costPerDay = 7500;
    const totalCost = costPerDay * duration * (group === 'Solo' ? 1 : group === 'Couple' ? 1.7 : 2.5);

    // Build Day-by-Day Timeline
    let daysHtml = '';
    const topPlaces = state.places;

    for (let day = 1; day <= duration; day++) {
      // Pick a place from state database
      const placeIndex = (day - 1) % topPlaces.length;
      const place = topPlaces[placeIndex];
      
      let morningActivity = `Visit the majestic <strong>${place.name}</strong>. Spend time exploring its architecture, taking guided local trails, and learning about history.`;
      let afternoonActivity = `Indulge in a lunch of local delicacies, specifically tasting some fresh <strong>${place.food}</strong> at a traditional restaurant. Walk around the local marketplace.`;
      let eveningActivity = `Experience a relaxing evening. Enjoy a sunset viewpoints trek or attend a classical cultural performance arranged in the community hub.`;

      // Pace adjustments
      if (pace === 'Relaxed') {
        afternoonActivity = `Enjoy a long, relaxed traditional lunch, followed by resting. Try local tea or drinks like <strong>${place.food}</strong> at your own pace.`;
        eveningActivity = `Take a peaceful sunset stroll around the main square. Rest early for the next day.`;
      } else if (pace === 'Fast-paced') {
        morningActivity = `Kick off early to <strong>${place.name}</strong>. Rent a cycle or hire a guide to cover every nook of the spot in 2 hours.`;
        afternoonActivity = `Quick stop to grab <strong>${place.food}</strong>. Immediately transition to visit the local market square and museum.`;
        eveningActivity = `Attend a sound and light heritage show, followed by exploring the night street market.`;
      }

      daysHtml += `
        <div class="timeline-day-card">
          <div class="timeline-day-dot"></div>
          <h4 class="timeline-day-title">Day ${day}: Exploring ${place.name}</h4>
          <div class="day-slots">
            <div class="day-slot">
              <div class="slot-time">Morning</div>
              <div class="slot-activity">
                <strong>Cultural Exploration</strong>
                <p>${morningActivity}</p>
              </div>
            </div>
            <div class="day-slot">
              <div class="slot-time">Afternoon</div>
              <div class="slot-activity">
                <strong>Gastronomy & Bazaars</strong>
                <p>${afternoonActivity}</p>
              </div>
            </div>
            <div class="day-slot">
              <div class="slot-time">Evening</div>
              <div class="slot-activity">
                <strong>Sunset & Rhythms</strong>
                <p>${eveningActivity}</p>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // Packing list suggestions based on category
    let packingList = ['Comfortable walking shoes', 'Valid Government ID cards', 'Personal medicines & charger'];
    if (interest === 'nature' || state.category === 'nature') {
      packingList.push('Windcheater jacket', 'Warm layers (for high altitudes)', 'Trekking backpack');
    } else if (interest === 'beaches' || state.category === 'beaches') {
      packingList.push('Sunscreen & Sunglasses', 'Cotton linen clothing', 'Sandals / flip-flops');
    } else if (interest === 'spiritual' || state.category === 'spiritual') {
      packingList.push('Traditional modest clothes', 'Head coverings / scarves', 'Slip-on shoes');
    } else if (interest === 'adventure' || state.category === 'adventure') {
      packingList.push('Binoculars & Camera', 'Mosquito repellent cream', 'Sturdy boots');
    }

    const packingHtml = packingList.map(item => `<li class="widget-list-item">${item}</li>`).join('');

    // Generate output
    itineraryRenderedTarget.innerHTML = `
      <div class="itinerary-layout">
        <div class="itinerary-title-card">
          <span class="state-badge dual">AI Recommended Journey</span>
          <h2 style="font-family: var(--font-title); font-size: 2.2rem; color: #fff; margin-top: 0.25rem;">${duration} Days in ${state.name}</h2>
          <p style="color: var(--text-secondary); margin-top: 0.25rem;">${state.description}</p>
          
          <div class="itinerary-meta-badges">
            <span class="itinerary-badge">Group: ${group}</span>
            <span class="itinerary-badge">Budget: ${budget}</span>
            <span class="itinerary-badge">Pace: ${pace}</span>
            <span class="itinerary-badge">Interests: ${interest.toUpperCase()}</span>
          </div>
        </div>

        <!-- Day-by-Day Timeline -->
        <div class="itinerary-timeline">
          ${daysHtml}
        </div>

        <!-- Widgets section (Cost & Checklist) -->
        <div class="itinerary-secondary-grid">
          <!-- Cost Breakdown Card -->
          <div class="widget-card">
            <h4>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="1" x2="12" y2="23"></line>
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
              </svg> Estimated Travel Budget
            </h4>
            <div class="widget-card-cost">₹${totalCost.toLocaleString('en-IN')}</div>
            <p style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.4;">
              Estimated cost includes local travel, economy lodging, sightseeing tickets, and meals for a ${group} trip.
            </p>
          </div>

          <!-- Packing Checklist Card -->
          <div class="widget-card">
            <h4>🎒 Recommended Packing List</h4>
            <ul class="widget-list">
              ${packingHtml}
            </ul>
          </div>

          <!-- Travel Advisory Card -->
          <div class="widget-card">
            <h4>💡 Advisor Travel Tips</h4>
            <ul class="widget-list">
              <li class="widget-list-item">Carry some cash since tiny local eateries do not accept digital payments.</li>
              <li class="widget-list-item">Dress conservatively when walking inside spiritual shrines or temple premises.</li>
              <li class="widget-list-item">Optimal time to head out is 8:30 AM to beat midday city traffic.</li>
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  // Print button listener
  const btnPrint = document.getElementById('btn-print-itinerary');
  if (btnPrint) {
    btnPrint.addEventListener('click', () => {
      window.print();
    });
  }

  // Share button listener
  const btnShare = document.getElementById('btn-share-itinerary');
  if (btnShare) {
    btnShare.addEventListener('click', () => {
      const destination = document.getElementById('planner-destination').value.trim();
      const duration = durationInput.value;
      const text = `Check out my customized ${duration}-day travel itinerary for ${destination} generated by IndiaTapestry AI Planner!`;
      
      navigator.clipboard.writeText(text).then(() => {
        alert("Itinerary link copied to clipboard!");
      }).catch(err => {
        console.error("Failed to copy itinerary text: ", err);
      });
    });
  }
});
