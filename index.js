import express from 'express';
import fs from 'fs';

const PORT = 3000;

const fileContent = fs.readFileSync('./paises.json', 'utf-8');
const data = JSON.parse(fileContent);

const server = express();

server.use(express.json());

const normalizeText = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

// GET /paises
// GET /paises?idioma=italiano
server.get('/paises', (req, res) => {
  const { idioma } = req.query;

  if (idioma) {
    const paisesConIdioma = data.filter((pais) =>
      pais.idioma.some(
        (idiomaPais) =>
          normalizeText(idiomaPais) === normalizeText(idioma)
      )
    );

    return res.json({
      status: 200,
      message: `Se encontraron ${paisesConIdioma.length} países que hablan ${idioma}`,
      data: paisesConIdioma
    });
  }

  res.json({
    status: 200,
    message: 'Todos los países',
    data
  });
});

// GET /paises/:nombre
server.get('/paises/:nombre', (req, res) => {
  const { nombre } = req.params;

  const paisEncontrado = data.find(
    (pais) =>
      normalizeText(pais.pais) === normalizeText(nombre)
  );

  if (!paisEncontrado) {
    return res.status(404).json({
      error: 'País no encontrado'
    });
  }

  res.json(paisEncontrado);
});

// POST /paises
server.post('/paises', (req, res) => {
  const { pais, idioma, continente } = req.body;

  if (!pais || !idioma || !continente) {
    return res.status(400).json({
      error: 'Pais, idioma y continente son obligatorios'
    });
  }

  const nuevoPais = {
    pais,
    idioma,
    continente
  };

  data.push(nuevoPais);
// para guardar el nuevo país en el archivo JSON
  fs.writeFileSync(
    './paises.json',
    JSON.stringify(data, null, 2)
  );

  res.status(201).json({
    message: 'País creado correctamente',
    data: nuevoPais
  });
});

// DELETE /paises/:nombre
server.delete('/paises/:nombre', (req, res) => {
  const { nombre } = req.params;

  const paisIndex = data.findIndex(
    (pais) =>
      normalizeText(pais.pais) === normalizeText(nombre)
  );

  if (paisIndex === -1) {
    return res.status(404).json({
      error: 'País no encontrado'
    });
  }

  const paisEliminado = data[paisIndex];

  data.splice(paisIndex, 1);

  // para guardar el cambio en el archivo JSON
  fs.writeFileSync(
    './paises.json',
    JSON.stringify(data, null, 2)
  );

  res.json({
    message: 'País eliminado correctamente',
    data: paisEliminado
  });
});





server.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});