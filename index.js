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

  const guardarPaises = (paises) => {
  try {
    fs.writeFileSync(
      './paises.json',
      JSON.stringify(paises, null, 2)
    );
  } catch (error) {
    throw new Error('Error guardando el archivo JSON');
  }
};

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

  guardarPaises(data);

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

  guardarPaises(data);

  data.splice(paisIndex, 1);


  res.json({
    message: 'País eliminado correctamente',
    data: paisEliminado
  });
});





server.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});