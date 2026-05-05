const fs = require('fs');

const rawData = JSON.parse(fs.readFileSync('./pokemon_data.json', 'utf8'));

// Filter base forms only (sub === 0)
const basePokemon = rawData.results.filter(p => p.sub === 0);

const formattedPokemon = basePokemon.map(p => ({
  id: parseInt(p.no, 10),
  name: p.name,
  image: p.image_m,
})).filter(p => p.id <= 1025 && !(p.id >= 899 && p.id <= 905)); // Remove Hisui and anything beyond Pecharunt

// Define regions
const regions = [
  { id: 'kanto', name: 'カントー', start: 1, end: 151, image: 'https://zukan.pokemon.co.jp/zukan-api/up/images/index/7b705082db2e24dd4ba25166dac84e0a.png' },
  { id: 'johto', name: 'ジョウト', start: 152, end: 251, image: 'https://zukan.pokemon.co.jp/zukan-api/up/images/index/07936a2cd8b021d74ea411f1c2eb2f43.png' },
  { id: 'hoenn', name: 'ホウエン', start: 252, end: 386, image: 'https://zukan.pokemon.co.jp/zukan-api/up/images/index/2ffb6255057f9db1951f28b7ca2c5fc5.png' },
  { id: 'sinnoh', name: 'シンオウ', start: 387, end: 493, image: 'https://zukan.pokemon.co.jp/zukan-api/up/images/index/267d6050b16a49dd0ccbda96b52dc307.png' },
  { id: 'unova', name: 'イッシュ', start: 494, end: 649, image: 'https://zukan.pokemon.co.jp/zukan-api/up/images/index/2610b65f72e38c356f9e2b1cd5b0c950.png' },
  { id: 'kalos', name: 'カロス', start: 650, end: 721, image: 'https://zukan.pokemon.co.jp/zukan-api/up/images/index/2280d9cebe13e89b251fc43bd07ee50e.png' },
  { id: 'alola', name: 'アローラ', start: 722, end: 809, image: 'https://zukan.pokemon.co.jp/zukan-api/up/images/index/d462ddcc7bb544f8ce08e70a1a5fc5dc.png' },
  { id: 'galar', name: 'ガラル', start: 810, end: 898, image: 'https://zukan.pokemon.co.jp/zukan-api/up/images/index/2d02c7fbcdad05a63cbf9ba1b4ff44bc.png' },
  { id: 'paldea', name: 'パルデア', start: 906, end: 1025, image: 'https://zukan.pokemon.co.jp/zukan-api/up/images/index/ad98ffcff7cda6db5cfbb13fc5a2db38.png' }
];

const fileContent = `
// Pokemon data compiled from zukan.pokemon.co.jp
// Excludes Mega Evolutions, Regional Forms, and Hisui Region.

const POKEMON_REGIONS = ${JSON.stringify(regions, null, 2)};

const POKEMON_DATA = ${JSON.stringify(formattedPokemon, null, 2)};
`;

fs.writeFileSync('./data.js', fileContent);
console.log('Successfully generated data.js with ' + formattedPokemon.length + ' Pokemon.');
