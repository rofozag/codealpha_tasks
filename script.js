document.addEventListener('DOMContentLoaded', function() {
    const calculateBtn = document.getElementById('calculate-btn');
    const birthdateInput = document.getElementById('birthdate');
    const resultSection = document.getElementById('result');
    const yearsSpan = document.getElementById('years');
    const monthsSpan = document.getElementById('months');
    const daysSpan = document.getElementById('days');
    const totalDaysSpan = document.getElementById('total-days');
    const totalHoursSpan = document.getElementById('total-hours');
    const birthdaysSpan = document.getElementById('birthdays');
    const progressFill = document.getElementById('progress-fill');
    const lifePercentageSpan = document.getElementById('life-percentage');
    const zodiacSpan = document.getElementById('zodiac');
    const nextBirthdaySpan = document.getElementById('next-birthday');
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.querySelector('.theme-icon');
    const confettiCanvas = document.getElementById('confetti-canvas');
    const ctx = confettiCanvas.getContext('2d');

    // Theme switching
    const currentTheme = localStorage.getItem('theme') || 'light';
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeIcon.textContent = '☀️';
    }

    // Load saved birthdate
    const savedBirthdate = localStorage.getItem('birthdate');
    if (savedBirthdate) {
        birthdateInput.value = savedBirthdate;
    }

    themeToggle.addEventListener('click', function() {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        themeIcon.textContent = isDark ? '☀️' : '🌙';
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });

    // Confetti setup
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    let confettiParticles = [];

    function createConfetti() {
        for (let i = 0; i < 100; i++) {
            confettiParticles.push({
                x: Math.random() * confettiCanvas.width,
                y: Math.random() * confettiCanvas.height - confettiCanvas.height,
                size: Math.random() * 5 + 5,
                speedX: Math.random() * 3 - 1.5,
                speedY: Math.random() * 3 + 2,
                color: `hsl(${Math.random() * 360}, 100%, 50%)`,
                rotation: Math.random() * 360,
                rotationSpeed: Math.random() * 10 - 5
            });
        }
    }

    function animateConfetti() {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        confettiParticles.forEach((particle, index) => {
            particle.y += particle.speedY;
            particle.x += particle.speedX;
            particle.rotation += particle.rotationSpeed;

            if (particle.y > confettiCanvas.height) {
                confettiParticles.splice(index, 1);
            } else {
                ctx.save();
                ctx.translate(particle.x, particle.y);
                ctx.rotate(particle.rotation * Math.PI / 180);
                ctx.fillStyle = particle.color;
                ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
                ctx.restore();
            }
        });

        if (confettiParticles.length > 0) {
            requestAnimationFrame(animateConfetti);
        } else {
            confettiCanvas.style.display = 'none';
        }
    }

    function triggerConfetti() {
        confettiCanvas.style.display = 'block';
        createConfetti();
        animateConfetti();
    }

    calculateBtn.addEventListener('click', function() {
        const birthdate = new Date(birthdateInput.value);
        if (!birthdateInput.value || isNaN(birthdate.getTime())) {
            alert('Please enter a valid birth date!');
            return;
        }

        const today = new Date();
        if (birthdate > today) {
            alert('Birth date cannot be in the future!');
            return;
        }

        // Save birthdate to localStorage
        localStorage.setItem('birthdate', birthdateInput.value);

        // Add loading animation
        calculateBtn.classList.add('loading');
        calculateBtn.textContent = 'Calculating...';

        const age = calculateAge(birthdate, today);
        const lifeExpectancy = 80; // Average life expectancy
        const lifePercentage = Math.min((age.years / lifeExpectancy) * 100, 100);
        const zodiac = getZodiacSign(birthdate);
        const nextBirthday = getNextBirthday(birthdate, today);
        const isBirthdayToday = nextBirthday.includes('Happy Birthday');

        // Animate numbers
        animateNumber(yearsSpan, age.years);
        animateNumber(monthsSpan, age.months);
        animateNumber(daysSpan, age.days);
        animateNumber(totalDaysSpan, age.totalDays);
        animateNumber(totalHoursSpan, age.totalHours);
        animateNumber(birthdaysSpan, age.years);
        animateNumber(lifePercentageSpan, Math.round(lifePercentage));

        // Update progress bar
        setTimeout(() => {
            progressFill.style.width = lifePercentage + '%';
        }, 500);

        // Update zodiac and next birthday
        const chineseZodiac = getChineseZodiac(birthdate);
        zodiacSpan.textContent = `Your Western zodiac sign is ${zodiac}. Your Chinese zodiac sign is ${chineseZodiac}.`;
        nextBirthdaySpan.textContent = nextBirthday;

        resultSection.style.display = 'flex';

        // Trigger confetti if it's birthday
        if (isBirthdayToday) {
            triggerConfetti();
        }

        // Remove loading animation
        setTimeout(() => {
            calculateBtn.classList.remove('loading');
            calculateBtn.textContent = 'Calculate Age';
        }, 1500);
    });

    function calculateAge(birth, current) {
        let years = current.getFullYear() - birth.getFullYear();
        let months = current.getMonth() - birth.getMonth();
        let days = current.getDate() - birth.getDate();

        // Adjust for negative months or days
        if (days < 0) {
            months--;
            days += new Date(current.getFullYear(), current.getMonth(), 0).getDate();
        }
        if (months < 0) {
            years--;
            months += 12;
        }

        // Total days lived
        const totalDays = Math.floor((current - birth) / (1000 * 60 * 60 * 24));
        const totalHours = totalDays * 24;

        return {
            years: years,
            months: months,
            days: days,
            totalDays: totalDays,
            totalHours: totalHours
        };
    }

    function animateNumber(element, target) {
        const start = parseInt(element.textContent) || 0;
        const duration = 1000; // 1 second
        const step = (target - start) / (duration / 16); // 60fps
        let current = start;

        const timer = setInterval(() => {
            current += step;
            if ((step > 0 && current >= target) || (step < 0 && current <= target)) {
                current = target;
                clearInterval(timer);
            }
            element.textContent = Math.floor(current);
        }, 16);
    }

    function getZodiacSign(birthdate) {
        const month = birthdate.getMonth() + 1;
        const day = birthdate.getDate();

        if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return 'Aquarius';
        if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return 'Pisces';
        if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return 'Aries';
        if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return 'Taurus';
        if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return 'Gemini';
        if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return 'Cancer';
        if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return 'Leo';
        if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return 'Virgo';
        if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return 'Libra';
        if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return 'Scorpio';
        if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return 'Sagittarius';
        if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return 'Capricorn';

        return 'Unknown';
    }

    function getNextBirthday(birthdate, today) {
        const currentYear = today.getFullYear();
        let nextBirthday = new Date(currentYear, birthdate.getMonth(), birthdate.getDate());

        if (nextBirthday < today) {
            nextBirthday = new Date(currentYear + 1, birthdate.getMonth(), birthdate.getDate());
        }

        const diffTime = nextBirthday - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            return "Happy Birthday! 🎉";
        } else if (diffDays === 1) {
            return "Your next birthday is tomorrow!";
        } else {
            return `Your next birthday is in ${diffDays} days.`;
        }
    }

    function getChineseZodiac(birthdate) {
        const year = birthdate.getFullYear();
        const animals = [
            'Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake',
            'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'
        ];
        const index = (year - 4) % 12;
        return animals[index];
    }
});
