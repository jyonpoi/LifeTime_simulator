document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('lifeTimerForm');
  const resultDiv = document.getElementById('result');
  const ageDiv = document.getElementById('ageDisplay');
  const progressFill = document.getElementById('progress-fill');
  const progressText = document.getElementById('progress-text');
  const lifeFill = document.getElementById('life-fill');
  const milestoneDiv = document.getElementById('milestones');
  const quote = document.querySelector('.quote');
  const themeToggle = document.getElementById('themeToggle');
  const yearSelect = document.getElementById('birthYear');
  const monthSelect = document.getElementById('birthMonth');
  const daySelect = document.getElementById('birthDay');

  let timerInterval;

  for (let y = new Date().getFullYear(); y >= 1900; y--) {
    yearSelect.innerHTML += `<option value="${y}">${y}年</option>`;
  }
  for (let m = 1; m <= 12; m++) {
    monthSelect.innerHTML += `<option value="${m}">${m}月</option>`;
  }
  for (let d = 1; d <= 31; d++) {
    daySelect.innerHTML += `<option value="${d}">${d}日</option>`;
  }

  yearSelect.value = localStorage.getItem('savedYear') || "";
  monthSelect.value = localStorage.getItem('savedMonth') || "";
  daySelect.value = localStorage.getItem('savedDay') || "";
  document.getElementById('gender').value = localStorage.getItem('savedGender') || "";

  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    document.body.classList.toggle('light');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const gender = document.getElementById('gender').value;
    const y = yearSelect.value;
    const m = monthSelect.value;
    const d = daySelect.value;

    if (!gender || !y || !m || !d) {
      resultDiv.innerHTML = "性別と誕生日をすべて選択してください。";
      return;
    }

localStorage.setItem('savedGender', gender);
localStorage.setItem('savedYear', y);
localStorage.setItem('savedMonth', m);
localStorage.setItem('savedDay', d);


        const birthday = new Date(`${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`);
    const now = new Date();
    let age = now.getFullYear() - birthday.getFullYear();
    const hasHadBirthdayThisYear =
      now.getMonth() > birthday.getMonth() ||
      (now.getMonth() === birthday.getMonth() && now.getDate() >= birthday.getDate());
    if (!hasHadBirthdayThisYear) age--;

    ageDiv.innerHTML = `<strong>現在の年齢:</strong> ${age}歳`;

    const averageLifespan = gender === 'male' ? 81.09 : 87.13;
    const lifespanMs = averageLifespan * 365.25 * 24 * 60 * 60 * 1000;

    // 節目表示
    const milestones = [
      { label: "成人 (20歳)", age: 20 },
      { label: "就職 (22歳)", age: 22 },
      { label: "結婚平均 (30歳)", age: 30 },
      { label: "子育てピーク (40歳)", age: 40 },
      { label: "定年 (65歳)", age: 65 }
    ];

    const milestoneResults = milestones.map(m => {
      const milestoneDate = new Date(birthday);
      milestoneDate.setFullYear(milestoneDate.getFullYear() + m.age);
      const diffMs = milestoneDate - now;
      const diffYears = diffMs / (365.25 * 24 * 60 * 60 * 1000);
      return {
        label: m.label,
        remaining: diffYears > 0 ? `${diffYears.toFixed(2)} 年後` : "達成済み"
      };
    });

    milestoneDiv.innerHTML = `<strong>人生の節目までのカウントダウン:</strong><br><br>` +
      milestoneResults.map(m => `${m.label}: ${m.remaining}`).join("<br>");

    // タイマー更新
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      const now = new Date();
      const ageMs = now - birthday;
      const remainingMs = lifespanMs - ageMs;

      if (remainingMs <= 0) {
        resultDiv.innerHTML = "お疲れさまでした。平均寿命を超えました 🎉";
        progressFill.style.width = "100%";
        progressText.innerText = `人生の 100% が経過しました`;
        lifeFill.style.width = "0%";
        quote.innerText = "あなたは平均寿命を超えました。";
        clearInterval(timerInterval);
        return;
      }

      const remainingYears = remainingMs / (365.25 * 24 * 60 * 60 * 1000);
      const remainingDays = remainingYears * 365.25;
      const remainingHours = remainingDays * 24;
      const remainingMinutes = remainingHours * 60;
      const remainingSeconds = remainingMinutes * 60;

      resultDiv.innerHTML = `
        <strong>残り時間（平均寿命ベース）:</strong><br>
        年: ${remainingYears.toFixed(2)} 年<br>
        日: ${Math.floor(remainingDays).toLocaleString()} 日<br>
        時間: ${Math.floor(remainingHours).toLocaleString()} 時間<br>
        分: ${Math.floor(remainingMinutes).toLocaleString()} 分<br>
        秒: ${Math.floor(remainingSeconds).toLocaleString()} 秒
      `;

      const progressRatio = ageMs / lifespanMs;
      const progressPercent = Math.min((progressRatio * 100).toFixed(2), 100);

      // 色変化関数
      function getProgressColor(percent) {
        if (percent > 30) return '#4a90e2';       // 青
        if (percent > 10) return '#f5a623';       // 黄
        return '#e74c3c';                         // 赤
      }

      // 進捗バー更新
      progressFill.style.width = `${progressPercent}%`;
      progressFill.style.backgroundColor = getProgressColor(progressPercent);
      progressText.innerText = `人生の ${progressPercent}% が経過しました`;

      // 残り人生ゲージ更新（逆方向）
      lifeFill.style.width = `${100 - progressPercent}%`;
      lifeFill.style.backgroundColor = getProgressColor(progressPercent);

      // 哲学的メッセージ変化
      if (progressPercent > 50) {
        quote.innerText = "あなたの時間は、まだ選べる。";
      } else if (progressPercent > 20) {
        quote.innerText = "選択は、刻々と狭まっている。";
      } else {
        quote.innerText = "もう戻れない。今を生きろ。";
      }
    }, 1000);
  });
});