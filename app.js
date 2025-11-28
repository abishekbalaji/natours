const express = require('express');
const fs = require('fs');

const app = express();
app.use(express.json());

const toursJSON = fs.readFileSync(
  `${__dirname}/dev-data/data/tours-simple.json`
);

const tours = JSON.parse(toursJSON);

const getTourByID = (req, res) => {
  const id = parseInt(req.params.id);
  const tour = tours.find((elem) => elem.id === id);

  if (id > tours.length - 1 || !tour) {
    return res.status(404).json({
      status: 'failed',
      message: 'Tour not found!',
    });
  }

  res.status(200).json({
    status: 'success',
    data: { tour },
  });
};

const getAllTours = (req, res) => {
  if (tours && tours.length > 0) {
    res.status(200).json({
      status: 'success',
      results: tours.length,
      data: { tours },
    });
  } else {
    res.status(404).json({
      status: 'error',
      message: 'No tours available',
    });
  }
};

const createTour = (req, res) => {
  const newID = tours[tours.length - 1].id + 1;
  const newTour = Object.assign({ id: newID }, req.body);
  tours.push(newTour);

  fs.writeFile(
    `${__dirname}/dev-data/data/tours-simple.json`,
    JSON.stringify(tours),
    (err) => {
      if (err) {
        res.status(500).json({
          status: 'error',
          message: 'Could not save the new tour',
        });
      } else {
        res.status(201).json({
          status: 'success',
          data: { tour: newTour },
        });
      }
    }
  );
};

const updateTour = (req, res) => {
  const id = parseInt(req.params.id);
  const data = req.body;
  const tour = tours.find((elem) => elem.id === id);

  if (id >= tours.length || !tour) {
    return res.status(404).json({
      status: 'failed',
      message: 'Tour not found!',
    });
  }

  const updatedTour = { ...tour, ...data };
  tours[id] = updatedTour;

  fs.writeFile(
    `${__dirname}/dev-data/data/tours-simple.json`,
    JSON.stringify(tours),
    (err) => {
      if (err) {
        res.status(500).json({
          status: 'failed',
          message: 'Could not update the tour!',
        });
      } else {
        res.status(200).json({
          status: 'success',
          data: { tour: updatedTour },
        });
      }
    }
  );
};

const deleteTour = (req, res) => {
  const id = parseInt(req.params.id);
  if (id > tours.length - 1) {
    return res.status(404).json({
      status: 'failed',
      message: 'Tour not found!',
    });
  }
  const newTours = tours.toSpliced(id, 1);
  console.log(`New Tours: ${newTours}`);
  fs.writeFile(
    `${__dirname}/dev-data/data/tours-simple.json`,
    JSON.stringify(newTours),
    (err) => {
      if (err) {
        res.status(500).json({
          status: 'failed',
          message: 'Could not delete the tour!',
        });
      } else {
        res.status(204).json({
          status: 'success',
          data: null,
        });
      }
    }
  );
};

app.route('/api/v1/tours').get(getAllTours).post(createTour);

app
  .route('/api/v1/tours/:id')
  .get(getTourByID)
  .patch(updateTour)
  .delete(deleteTour);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`App running on port: ${port}`);
});
