// Static artwork only. Local references let every card paint on its first frame.
export const birdArt = `<svg width="0" height="0" aria-hidden="true" style="position:absolute">
  <defs>
    <g id="bca-bird-eye">
      <circle r="7" fill="#fffdf1" stroke="none"/>
      <circle r="5.5" fill="#14273c" stroke="none"/>
      <circle cx="-1.8" cy="-2" r="2" fill="white" stroke="none"/>
    </g>
    <g id="bca-bird-pond">
      <rect width="160" height="150" fill="#c6efff"/>
      <circle cx="128" cy="28" r="18" fill="#ffdc69"/>
      <path fill="white" d="M0 18q14-11 19 2 12-6 15 5h-34ZM107 39q4-12 14-6 12-15 23-2 12-3 16 8Z"/>
      <path fill="#80d4bc" d="M0 89Q36 54 80 83q51-33 80-14v46H0Z"/>
      <path fill="#419f84" d="M0 86q38-6 78 12 51-17 82-12v27H0Z"/>
      <path fill="#78dce0" d="M0 99h160v51H0Z"/>
      <path fill="#3db6c4" d="M0 116h32l8 5h70l14 6h36v23H0Z"/>
      <path fill="none" stroke="white" stroke-width="3" stroke-linecap="round" d="M15 110h19m97 1h16m-116 21h18m51 7h14m-54-2h5"/>
      <path fill="#228373" d="M0 150v-28l8 14q-3-22 3-39l4 39 12-15-7 29Zm160 0v-48l-7 29-10-17 4 26-14-8 8 18Z"/>
      <path fill="#8ed657" d="M0 150v-16l10 11 10-12-4 17Zm160 0v-21l-8 14-11-5 6 12Z"/>
    </g>
    <g id="bca-bird-grove">
      <rect width="160" height="150" fill="#daf4be"/>
      <path fill="#fff0a2" d="M0 0h160v54Q84 96 0 47Z"/>
      <circle cx="33" cy="38" r="19" fill="#fffcd9"/>
      <path fill="#a0db82" d="M0 91q17-19 32-6 41-19 67 11 26-24 61-26v80H0Z"/>
      <path fill="#68c194" d="M0 12q28 2 32-12H0Zm160 30q-18-2-22-19-18 2-25-23h47ZM0 150v-44q21-5 29 9 41-16 65 12 39-19 66-18v41Z"/>
      <path fill="#268c71" d="M0 110q20 12 16 28 9-13 30-10-7 13-17 15l30 7H0Zm160-26q-19 10-15 32-8-14-25-11 6 21 26 22l-22 23h36Z"/>
      <path fill="#9add58" d="M0 150v-18l15 14q4-9 21-12l-13 16Zm160 0v-36q-10 8-12 23-13-12-27-10 5 13 19 15l-10 8Z"/>
      <circle cx="15" cy="65" r="4" fill="#fffedd"/>
      <circle cx="134" cy="54" r="6" fill="#fffedd"/>
      <circle cx="123" cy="64" r="3" fill="#fffedd"/>
    </g>
    <g id="bca-bird-branch" stroke-linejoin="round">
      <path fill="#b66a3c" stroke="#503c36" stroke-width="3" d="m-3 113 34-1-14-12 7-3 23 13 86-6 31-12v14l-33 10-85 6-49 6Z"/>
      <path fill="none" stroke="#f2b669" stroke-width="3" stroke-linecap="round" d="m3 117 31-1m19-1 57-4"/>
      <path fill="#268051" d="M26 104Q5 103 4 83q22 1 22 21Zm1-1q-7-19 10-25 6 15-10 25Z"/>
    </g>
    <g id="bca-bird-feet" fill="none" stroke="#633b30" stroke-width="4" stroke-linecap="round">
      <path d="m67 98-3 12m-5 4q4-7 9-1m16-16-4 12m-5 3q4-7 9-1"/>
    </g>
  </defs>

  <symbol id="bca-bird-mallard" viewBox="0 0 160 150">
    <use href="#bca-bird-pond"/>
    <g stroke="#20344c" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">
      <path fill="#1b384b" d="m110 86 31-12-8 18-22 13Z"/>
      <path fill="#c9d5d9" d="M37 67q18-7 43 1l55 17q-4 38-61 37-43 0-49-27-2-16 12-28Z"/>
      <path fill="#ba5428" d="M37 67q12-6 33 0-10 31 9 54-48 2-54-26-2-16 12-28Z"/>
      <path fill="#fff7dc" d="m37 59 28-6 6 18q-14 11-38 1Z"/>
      <path fill="#087052" d="M24 52a25 25 0 1 1 46-12q1 10-5 18l2 6q-16 10-31 1l1-4q-9-1-13-9Z"/>
      <path stroke="none" fill="#22b984" d="M25 43q1-27 27-24 11 2 15 15-15-15-42 9Z"/>
      <path fill="#ffbd32" d="M27 43Q17 51 8 51q-3 13 22 9l9-5Z"/>
      <path fill="none" stroke="#92511b" stroke-width="2" d="m10 56 16-2"/>
      <use href="#bca-bird-eye" x="43" y="40"/>
      <path fill="#f4f1db" d="M68 78Q92 57 130 88q-14 15-46 12-17-4-16-22Z"/>
      <path fill="#425bbd" d="M79 85q17-5 45 6-13 7-32 6Z"/>
      <path fill="#899fa9" d="M68 78Q92 57 130 88l-25 1-9-5 2 7q-21 4-30-13Z"/>
      <path fill="none" stroke="#e5fafc" stroke-width="4" d="M30 117h91m5-4h10"/>
    </g>
  </symbol>

  <symbol id="bca-bird-heron" viewBox="0 0 160 150">
    <use href="#bca-bird-pond"/>
    <g stroke="#1c3650" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">
      <path fill="none" stroke="#6f4c3b" stroke-width="5" d="m84 87-2 23 4 14m19-36-8 17 8 16"/>
      <path fill="#fff8e7" d="M44 28Q53 5 77 18q21 10 6 29L68 63q-8 13 15 9 34-6 55 29l-41-1Q55 111 47 81q-6-18 12-32l7-9q-18 1-22-12Z"/>
      <path fill="#20354c" d="M52 22q14-14 31-4l28-5-22 11 15 4-27-2q-10-8-25-4Z"/>
      <path fill="#ffa934" d="M46 26 6 37l45 1 6-4Z"/>
      <path fill="none" stroke="#a55021" stroke-width="1.8" d="m16 36 30-3"/>
      <circle cx="61" cy="29" r="7" fill="#ffce52" stroke="none"/>
      <circle cx="61" cy="29" r="4.5" fill="#172b42" stroke="none"/>
      <circle cx="60" cy="27" r="1.7" fill="white" stroke="none"/>
      <path fill="none" stroke="#798e9c" d="m71 40-1 6m-9 11-5 6m-3 9 2 7m6 2 4 5"/>
      <path fill="#719abe" d="M75 77q23-24 50 3l19 21-22-4 4 5-19-5 4 5q-27 0-36-25Z"/>
      <path fill="#a8c7d9" d="M75 77q19-22 45-2l10 11-17-5 2 7-15-6 2 6q-19 0-27-11Z"/>
      <path fill="none" stroke="#efffff" stroke-width="4" d="M74 124h19m5-3h16"/>
    </g>
  </symbol>

  <symbol id="bca-bird-kingfisher" viewBox="0 0 160 150">
    <use href="#bca-bird-pond"/>
    <path fill="#bf774a" stroke="#573f35" stroke-linejoin="round" stroke-width="3" d="M52 150v-39l13-4 13 4 9-4 6 5v38"/>
    <path fill="none" stroke="#8f4b34" stroke-width="4" stroke-linecap="round" d="M60 118v21m9-11v23m14-36v18"/>
    <use href="#bca-bird-feet"/>
    <g stroke="#18314d" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">
      <path fill="#497098" d="m101 73 34 43-15 7-33-33Z"/>
      <path fill="#fffcf3" d="M48 51q2 9-3 23-7 25 29 29 25 3 38-16L91 47Z"/>
      <path fill="#365f85" d="M47 67q15 11 47-4l8 11q-34 18-58 5Z"/>
      <path fill="#41729e" d="M44 46Q40 27 58 22L53 9l17 9 2-12 11 11 12-8-1 13 17-3-7 15 12 3-16 11 1 9-15-4Q74 72 55 58Z"/>
      <path fill="#7ec1da" stroke="none" d="M48 38q5-16 20-15l-4-5 10 5 1-8 8 9 7-6-3 10Q65 23 48 38Z"/>
      <path fill="#26374b" d="m47 38-41 9 45 3Z"/>
      <use href="#bca-bird-eye" x="62" y="39"/>
      <path fill="white" stroke="none" d="m75 44 14-4-6 9-10 1Z"/>
      <path fill="#527fb0" d="M85 62q20-5 28 15l15 27-18-6 3 6Q79 88 85 62Z"/>
      <path stroke="#f6fcff" fill="none" d="m96 68 5 4m-6 3 4 4m7 1 4 5"/>
    </g>
  </symbol>

  <symbol id="bca-bird-cardinal" viewBox="0 0 160 150">
    <use href="#bca-bird-grove"/>
    <use href="#bca-bird-branch"/>
    <use href="#bca-bird-feet"/>
    <g stroke="#472c39" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#b82b3d" d="m102 75 44 54-18 9-44-47Z"/>
      <path fill="none" stroke="#f54a41" d="m106 93 26 35"/>
      <path fill="#ed3541" d="M34 51q-6-22 19-29L80 6l-6 15 12-3-8 11q10 6 12 22 23 13 24 35-15 24-49 16-29-8-27-34Z"/>
      <path fill="#ff6a47" stroke="none" d="M37 40q3-13 19-15l18-12-10 15q-14 0-27 12Zm4 28q13 10 13 20l13 11q-25-4-26-31Z"/>
      <path fill="#262d40" d="M32 44q11-13 23-5l8 13-9 4-2 13-12-9Z"/>
      <path fill="#ff9c28" d="m35 39-19 13 20 8 7-10Z"/>
      <path fill="none" stroke="#bd461c" stroke-width="2" d="m20 52 17-1"/>
      <use href="#bca-bird-eye" x="51" y="44"/>
      <path fill="#c3243e" d="M70 58q15-17 37 8l16 33-18-5 2 6q-40-14-37-42Z"/>
      <path fill="#f94944" d="M70 58q16-17 37 8l9 16-21-12 4 9q-19-1-29-21Z"/>
      <path fill="none" stroke="#ff8260" d="m77 57 9-1"/>
    </g>
  </symbol>

  <symbol id="bca-bird-jay" viewBox="0 0 160 150">
    <use href="#bca-bird-grove"/>
    <use href="#bca-bird-branch"/>
    <use href="#bca-bird-feet"/>
    <g stroke="#1d314b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
      <path fill="#449bea" d="m95 71 56 53-16 14-58-48Z"/>
      <path fill="#fffdf3" d="m128 131 15-15 8 8-16 14Z"/>
      <path fill="none" stroke-width="5" d="m108 111 13-13m-4 21 13-13m-4 21 13-13"/>
      <path fill="#f7fcf7" d="M33 49q-2-20 20-26l39-10-10 11 10 2-10 6q8 11 5 21 30 18 20 39-20 17-46 8-25-6-24-31Z"/>
      <path fill="#3c97ed" d="M33 46q-1-18 20-23l39-10-10 11 10 2-10 6 5 17-16-9q-26-9-38 6Z"/>
      <path fill="#26364a" d="M35 43 11 52l25 1 11-7Z"/>
      <path fill="none" stroke-width="6" d="M66 38q11 26-29 30m35-23 8 6"/>
      <use href="#bca-bird-eye" x="51" y="44"/>
      <path fill="#4196e2" d="M71 61q13-17 37 10l15 30-15-5 2 5Q71 91 71 61Z"/>
      <path fill="#f8fcff" d="m77 78 18-18 9 7-17 18Z"/>
      <path fill="none" d="m96 85 12-13m-4 17 9-9"/>
      <path fill="none" stroke="#8fdcff" d="m45 33 20-8m14 41 5-6"/>
    </g>
  </symbol>

  <symbol id="bca-bird-owl" viewBox="0 0 160 150">
    <use href="#bca-bird-grove"/>
    <use href="#bca-bird-branch"/>
    <use href="#bca-bird-feet"/>
    <g stroke="#513534" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">
      <path fill="#ce7c3e" d="m93 89 9 39-21 2-11-29Z"/>
      <path fill="#fffae9" d="M48 46q-20 48 27 56 40 2 37-55Z"/>
      <path fill="#c38444" d="M47 48q-16 11-10 49 19-6 19-39Zm60 0q21 6 11 55-16-3-22-43Z"/>
      <path fill="none" stroke="#fff2c7" d="m42 73 4 2m-4 7 3 1m62-9 4-2m-2 11 4-2m-2 10 3-1"/>
      <path fill="#e7a450" d="M37 40Q36 9 77 8q43 0 41 35-3 26-41 32-40-6-40-35Z"/>
      <path fill="#fffdf1" stroke="#aa5c31" d="M77 31Q57 7 45 32q-7 21 32 39 40-18 33-39-11-24-33-1Z"/>
      <path fill="#e6ae58" stroke-width="2" d="m72 48 5-4 5 4-5 13Z"/>
      <g fill="#20263a" stroke="none">
        <ellipse cx="61" cy="41" rx="7" ry="9"/>
        <ellipse cx="93" cy="41" rx="7" ry="9"/>
        <circle cx="59" cy="38" r="2.5" fill="white"/>
        <circle cx="91" cy="38" r="2.5" fill="white"/>
      </g>
      <path fill="none" stroke="#c1804a" d="m61 77 2 2 2-2m8 9 2 2 2-2m7-7 2 2 2-2m-4 11h1m-19 0h1"/>
    </g>
  </symbol>
</svg>`;
