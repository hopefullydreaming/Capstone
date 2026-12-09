const express = require('express');
const { Resend } = require('resend');
const helmet = require('helmet');

const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');

const cors = require('cors');
const bcrypt = require('bcrypt');
const db = require('./db');

const uuid = require('uuid');

if (process.env.NODE_ENV !== 'production') {
  process.loadEnvFile();
}

const app = express();

app.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
      fontSrc: ["'self'"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
      workerSrc: ["'self'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
    },
  })
);

app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));

app.use(express.json());

const resend = new Resend(process.env.RESEND_API_KEY);

app.use(bodyParser.json());

const JWT_SECRET = process.env.JWT_SECRET;

const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
  res.setHeader("Content-Security-Policy", "frame-ancestors 'none';");
  res.setHeader("X-Frame-Options", "DENY");
  next();
});


// #region auth
app.get('/health', async (req, res) => {
  res.status(200).json({ message: 'Server is healthy' });
});


app.post('/signupattempt', async (req, res) => {
  const { username, email, password } = req.body;
  var id = null;

  try {

    // Find the user by email
    const checkUniqueEmail = 'SELECT * FROM users WHERE email = ?';
    const emailResults = await db.query(checkUniqueEmail, [email], async (err, results) => {
      if (err) throw err;
    });

    if (emailResults[0].length > 0) {
      res.status(409).send('Email already linked to an account.');
      return;
    }

    // Find the user by email
    const checkUniqueUsername = 'SELECT * FROM users WHERE username = ?';
    const usernameResults = await db.query(checkUniqueUsername, [username], async (err, results) => {
      if (err) throw err;
    });

    if (usernameResults[0].length > 0) {
      res.status(409).send('Username already taken.');
      return;
    }

    if (!checkPasswordValidity(password)) {
      res.status(409).send('Password must be 8 characters long and contain a number, an uppercase letter and a lowercase letter.');
      return;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert the new user into the database
    const query = 'INSERT INTO users (row_id, username, email, hash) VALUES (?, ?, ?, ?)';
    const result = await db.query(query, [null, username, email, hashedPassword], async (err, result) => {
      if (err) throw err;
      res.status(201).send('User registered successfully');
    });

    id = result.insertId

    // Create payload for JWT
    const payload = {
      id: id,
      username: username,
      homebrew_row_id: null
    };


    let token = createToken(payload)

    res.cookie("SESSIONID", token.token, token.params);

    res.json({ message: 'Login successful', username, homebrew_row_id: null });

    res.send(result);

  } catch (error) {
    res.status(500).send('Error registering user');
  }


});


app.post('/loginattempt', async (req, res) => {

  const { email, password } = req.body;
  var id = null;
  var username = null;
  try {

    // Find the user by email
    const query = 'SELECT * FROM users WHERE email = ?';
    const results = await db.query(query, [email], async (err, results) => {
      if (err) throw err;
    });

    if (results.length > 0) {
      const user = results[0][0];

      const isMatch = await bcrypt.compare(password, user.hash);

      if (isMatch) {
        username = user.username;
        id = user.row_id;
        homebrew_row_id = user.homebrew_row_id

        const payload = {
          id: id,
          username: username,
          homebrew_row_id: homebrew_row_id
        };

        let token = createToken(payload)

        res.cookie("SESSIONID", token.token, token.params);

        res.json({ message: 'Login successful', username, homebrew_row_id });

      } else {
        res.status(401).send('Email or password is incorrect.');
      }
    } else {
      res.status(404).send('User not found');
    }
  } catch (error) {
    res.status(500).send('an error occured');
  }

});

function createToken(payload) {

  const isProduction = process.env.NODE_ENV === 'production';

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: isProduction ? '1h' : '8h' });

  return {
    token: token,
    params: {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: isProduction ? 60 * 60 * 1000 : 60 * 60 * 1000 * 8
    }
  }

}

function checkPasswordValidity(password) {
  const is8Char = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  return is8Char && hasUpper && hasLower && hasNumber;
}

app.post('/forgot-password', async (req, res) => {
  const email = req.body.email;

  try {
    // Find the user by email
    const query = 'SELECT * FROM users WHERE email = ?';
    const results = await db.query(query, [email], async (err, results) => {
      if (err) {
        return res.status(200).json({ message: 'If that email exists, a reset link was sent.' });
      }
    });

    if (results.length > 0) {
      const user = results[0][0];

      const rawToken = uuid.v4();

      const hashedToken = await bcrypt.hash(rawToken, 10);

      let sql = `UPDATE users
               SET reset_token_hash = ?
               , reset_token_expires = ?

               WHERE row_id = ?;`;

      let expires = Date.now() + 30 * 60 * 1000;

      const result = await db.query(sql, [hashedToken, expires, user.row_id], async (err, result) => {
        if (err) throw err;
      });

      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${rawToken}`;

      const { error } = await resend.emails.send({
        from: 'Support <no-reply@hope-hemingway-capstone-project.ca>',
        to: [user.email],
        subject: 'Reset Your Password',
        html: `
        <p>You requested a password reset.</p>
        <p>Click <a href="${resetUrl}">here</a> to set a new password. This link expires in 30 minutes.</p>
      `,
      });

      if (error) {
        return res.status(500).json({ message: 'Failed to send reset email.' });
      }

    }

    res.status(200).json({ message: 'If that email exists, a reset link was sent.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error while sending email.' });
  }

});

app.post('/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;


  if (!checkPasswordValidity(newPassword)) {
    res.status(409).send('Password must be 8 characters long and contain a number, an uppercase letter and a lowercase letter.');
    return;
  }

  try {
    let query = `SELECT * FROM users WHERE reset_token_expires > ?;`;

    const results = await db.query(query, [Date.now()], async (err, results) => {
      if (err) {
        return res.status(200).json({ message: 'If that email exists, a reset link was sent.' });
      }
    });

    if (results.length > 0) {
      const users = results[0];
      let user = null;

      for (let i in users) {
        let isMatch = await bcrypt.compare(token, users[i].reset_token_hash);
        if (isMatch) {
          user = users[i]
        }
      }

      if (!user) {
        return res.status(400).json({ message: 'Invalid or expired reset token.' });
      }

      let passwordHash = await bcrypt.hash(newPassword, 10);


      let sql = `UPDATE users
               SET hash = ?
               , reset_token_hash = ?
               , reset_token_expires = ?

               WHERE row_id = ?;`;


      const result = await db.query(sql, [passwordHash, null, null, user.row_id], async (err, result) => {
        if (err) throw err;
      });

    }
    res.status(200).json({ message: 'Password has been reset successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error while resetting password.' });
  }
});

app.post('/logout', function (req, res) {

  const isProduction = process.env.NODE_ENV === 'production';

  res.clearCookie('SESSIONID', {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/'
  });

  res.send({ success: true });
});


// Middleware for JWT verification
const authenticateJWT = (req, res, next) => {

  if (!req.headers.cookie) {
    return res.status(401).json({ message: 'Token missing' });
  }

  const token = req.headers.cookie.slice(10);

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};



// Middleware for JWT verification and verify homebrewer
const authenticateHomebrewerJWT = (req, res, next) => {

  if (!req.headers.cookie) {
    return res.status(401).json({ message: 'Token missing' });
  }

  const token = req.headers.cookie.slice(10);

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;

    if (req.user.homebrew_row_id == null) {
      res.status(401).json({ message: "Logged In User is not a homebrewer" });
    }


    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};


app.get('/api/username', authenticateJWT, async (req, res) => {
  res.json({
    id: req.user.id,
    username: req.user.username,
    homebrew_row_id: req.user.homebrew_row_id
  });
});

app.post('/api/set-password', authenticateJWT, async (req, res) => {
  const { newPassword } = req.body;
  let user_id = req.user.id;


  if (!checkPasswordValidity(newPassword)) {
    res.status(409).send('Password must be 8 characters long and contain a number, an uppercase letter and a lowercase letter.');
    return;
  }

  let passwordHash = await bcrypt.hash(newPassword, 10);

  try {

    let sql = `UPDATE users
               SET hash = ?
               , reset_token_hash = ?
               , reset_token_expires = ?

               WHERE row_id = ?;`;


    const result = await db.query(sql, [passwordHash, null, null, user_id], async (err, result) => {
      if (err) throw err;
    });


    res.status(200).json({ message: 'Password has been reset successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error while resetting password.' });
  }
});



app.post('/api/homebrew-apply', authenticateJWT, async (req, res) => {

  try {
    const query = 'SELECT * FROM users WHERE username = ?';
    const results = await db.query(query, [req.user.username])

    if (results.length > 0) {
      const user = results[0][0];

      if (user.homebrew_request_pending) {

        return res.status(200).json({ message: 'you have already requested homebrew permissions. please wait for your request to be approved' });
      }
      else {

        if (user.homebrew_row_id != null) {

          return res.status(200).json({ message: 'you have already have homebrew permissions.' });
        }
        else {

          let adminEmail = process.env.ADMIN_EMAIL

          const { error } = await resend.emails.send({
            from: 'Support <no-reply@hope-hemingway-capstone-project.ca>',
            to: [adminEmail],
            subject: 'Homebrew Application',
            html: `
        <p>${user.username} requested homebrew permissions.</p>
        <p>Reasons: </p>
        <p>${req.body.arguments}</p>
      `,
          });

          if (error) {
            return res.status(500).json({ message: 'Failed to send request email.' });
          }


          let sql = `UPDATE users
               SET homebrew_request_pending = ?

               WHERE row_id = ?;`;

          const result = await db.query(sql, [true, user.row_id], async (err, result) => {
            if (err) throw err;
          });


        }
      }

    }

    res.status(200).json({ message: 'your request has been sent.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error while sending email.' });
  }

});


//#endregion


//#region species

// Get all species
app.get('/api/species', authenticateJWT, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM species');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



// Get all subspecies
app.get('/api/subspecies/', authenticateJWT, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT 

            a.row_id, a.name, a.description, 
            a.species_row_id, a.source_row_id, 
            b.name AS species_name, c.name AS source_name

            FROM subspecies AS a
            INNER JOIN species AS b
            ON b.row_id = a.species_row_id
            INNER JOIN sources AS c
            ON c.row_id = a.source_row_id`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




//#endregion

//#region classes
// Get all classes
app.get('/api/class', authenticateJWT, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM classes');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/class_data/:class_row_id', authenticateJWT, async (req, res) => {
  let class_row_id = req.params.class_row_id;
  try {

    let sql = `SELECT * FROM classes WHERE row_id = ?;`;

    const [rows] = await db.query(sql, [class_row_id], async (err, result) => {
      if (err) throw err;
    });

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/class_options/:level/:option_id', authenticateJWT, async (req, res) => {
  let level = req.params.level;
  let option_id = req.params.option_id;
  try {
    let sql = `SELECT * FROM class_options WHERE feature_id = ? AND (prerequisite_level IS NULL OR prerequisite_level <= ?);`;

    const [rows] = await db.query(sql, [option_id, level], async (err, result) => {
      if (err) throw err;
    });

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



// Get all subclasses
app.get('/api/subclass/', authenticateJWT, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT 

            a.row_id, a.name, a.description, 
            a.class_row_id, a.source_row_id, 
            b.name AS class_name, c.name AS source_name

            FROM subclasses AS a
            INNER JOIN classes AS b
            ON b.row_id = a.class_row_id
            INNER JOIN sources AS c
            ON c.row_id = a.source_row_id`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
//#endregion

//#region character

// post character
app.post('/api/character', authenticateJWT, async (req, res) => {
  let user_id = req.user.id;
  try {

    let sql = `INSERT INTO characters (

        row_id, user_row_id, class_row_id, subclass_row_id, level, name, 
        background_row_id, species_row_id, subspecies_row_id, 
        strength, dexterity, constitution, intelligence, wisdom, charisma, data

        ) VALUES (?)`;

    const values = [[
      null,

      user_id,
      req.body.class_row_id,
      req.body.subclass_row_id,



      req.body.level,
      req.body.name,

      req.body.background_row_id,
      req.body.species_row_id,
      req.body.subspecies_row_id,

      req.body.strength,
      req.body.dexterity,
      req.body.constitution,
      req.body.intelligence,
      req.body.wisdom,
      req.body.charisma,

      req.body.data
    ]];

    const result = await db.query(sql, values);

    res.send(result);


  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// put character data
app.put('/api/character/data/:row_id', authenticateJWT, async (req, res) => {

  let row_id = req.body.row_id;
  let route_row_id = req.params.row_id;
  let data = req.body.data;
  let stats = req.body.stats;
  let level = req.body.level;

  try {

    if (route_row_id == row_id) {

      let sql = `UPDATE characters
               SET data = ?
               , level = ?
               , strength = ?
               , dexterity = ?
               , constitution = ?
               , intelligence = ?
               , wisdom = ?
               , charisma = ?

               WHERE row_id = ?;`;


      const result = await db.query(sql, [data, level, stats.strength, stats.dexterity, stats.constitution, stats.intelligence, stats.wisdom, stats.charisma, row_id], async (err, result) => {
        if (err) throw err;
      });

      res.send(result);
    } else {
      res.status(401).send('Invalid credentials');
    }

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// put character name
app.put('/api/character/name/:row_id', authenticateJWT, async (req, res) => {

  let row_id = req.body.row_id;
  let route_row_id = req.params.row_id;
  let name = req.body.name;

  try {

    if (route_row_id == row_id) {

      let sql = `UPDATE characters
               SET name = ?
               WHERE row_id = ?;`;


      const result = await db.query(sql, [name, row_id], async (err, result) => {
        if (err) throw err;
      });

      res.send(result);
    } else {
      res.status(401).send('Invalid credentials');
    }

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Get all characters
app.get('/api/character', authenticateJWT, async (req, res) => {
  let user_id = req.user.id;

  try {

    const query = `SELECT 
            
            a.row_id, a.name, a.level,

            a.class_row_id, a.subclass_row_id, 
            b.name AS class_name, c.name AS subclass_name,

            a.species_row_id, a.subspecies_row_id, 
            d.name AS species_name, e.name AS subspecies_name

            FROM characters AS a
            
            INNER JOIN classes AS b
            ON b.row_id = a.class_row_id
            LEFT JOIN subclasses AS c
            ON c.row_id = a.subclass_row_id
            
            INNER JOIN species AS d
            ON d.row_id = a.species_row_id
            LEFT JOIN subspecies AS e
            ON e.row_id = a.subspecies_row_id

            WHERE a.user_row_id = ?`


    const [rows] = await db.query(query, [user_id], async (err, result) => {
      if (err) throw err;
    });

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Get one character
app.get('/api/character/:row_id', authenticateJWT, async (req, res) => {
  try {

    const row_id = req.params.row_id;
    const query = `SELECT 
            
            a.row_id, a.name, a.level,

            a.class_row_id, a.subclass_row_id, 
            b.name AS class_name, c.name AS subclass_name,

            a.species_row_id, a.subspecies_row_id, 
            d.name AS species_name, e.name AS subspecies_name,

            a.background_row_id, 
            f.name AS background_name, f.description AS background_description,
            f.feature_name AS background_feature_name, f.feature AS background_feature,

            a.strength, a.dexterity, a.constitution, a.intelligence, a.wisdom, a.charisma, a.data

            FROM characters AS a
            
            INNER JOIN classes AS b
            ON b.row_id = a.class_row_id
            LEFT JOIN subclasses AS c
            ON c.row_id = a.subclass_row_id
            
            INNER JOIN species AS d
            ON d.row_id = a.species_row_id
            LEFT JOIN subspecies AS e
            ON e.row_id = a.subspecies_row_id

            LEFT JOIN backgrounds AS f
            ON f.row_id = a.background_row_id

            WHERE a.row_id = ?`

    const [rows] = await db.query(query, [row_id], async (err, result) => {
      if (err) throw err;
    });

    let char = rows[0];



    const s_query = `SELECT 
            
            a.row_id, a.name, a.description, a.is_printed,
            a.species_row_id, a.subspecies_row_id, a.data

            FROM species_features AS a
            
            WHERE a.species_row_id = ?
            
            AND a.subspecies_row_id IS NULL OR a.subspecies_row_id = ?
            
            ORDER BY a.subspecies_row_id, a.row_id`

    const [s_features] = await db.query(s_query, [char.species_row_id, char.subspecies_row_id], async (err, result) => {
      if (err) throw err;
    });


    char['species_features'] = s_features



    const c_query = `SELECT 
            
            a.row_id, a.name, a.description, a.level,
            a.class_row_id, a.subclass_row_id,  a.data,
            b.name AS class_name, c.name AS subclass_name

            FROM class_features AS a
            
            INNER JOIN classes AS b
            ON b.row_id = a.class_row_id
            AND b.row_id = ?
            LEFT JOIN subclasses AS c
            ON c.row_id = a.subclass_row_id

            WHERE a.level <= ?
            AND (a.subclass_row_id IS NULL OR a.subclass_row_id = ?)
                        
            ORDER BY a.level, a.subclass_row_id, a.row_id`

    const [c_features] = await db.query(c_query, [char.class_row_id, char.level, char.subclass_row_id], async (err, result) => {
      if (err) throw err;
    });


    char['class_features'] = c_features




    res.json(char);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// delete one character
app.delete('/api/character/:row_id', authenticateJWT, async (req, res) => {

  try {
    let row_id = req.params.row_id;


    // Insert the new user into the database
    const query = 'DELETE FROM characters WHERE row_id =  ?';
    const result = await db.query(query, [row_id], async (err, result) => {
      if (err) throw err;
    });


    res.send(result);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


//#endregion

// Get all backgrounds
app.get('/api/background/', authenticateJWT, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM backgrounds');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all sources
app.get('/api/sources/', authenticateJWT, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM sources');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//#region features




// Get spcific subspecies
app.get('/api/species_features/:species_row_id/:subspecies_row_id', authenticateJWT, async (req, res) => {
  try {
    // sanitize
    let species_id = req.params.species_row_id;
    let subspecies_id = req.params.subspecies_row_id;


    const query = `SELECT 
            
            a.row_id, a.name, a.description, a.is_printed,
            a.species_row_id, a.subspecies_row_id, a.data

            FROM species_features AS a
            
            WHERE a.species_row_id = ?
            
            AND a.subspecies_row_id IS NULL OR a.subspecies_row_id = ?
            
            ORDER BY a.subspecies_row_id, a.row_id`

    const [rows] = await db.query(query, [species_id, subspecies_id], async (err, result) => {
      if (err) throw err;
    });


    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




// Get spcific subclasses
app.get('/api/class_features/:class_row_id/:subclass_row_id/:level', authenticateJWT, async (req, res) => {
  try {
    // sanitize
    let class_id = req.params.class_row_id;
    let subclass_id = req.params.subclass_row_id;
    let level = req.params.level;

    const query = `SELECT 
            
            a.row_id, a.name, a.description, a.level,
            a.class_row_id, a.subclass_row_id,  a.data,
            b.name AS class_name, c.name AS subclass_name

            FROM class_features AS a
            
            INNER JOIN classes AS b
            ON b.row_id = a.class_row_id
            AND b.row_id = ?
            LEFT JOIN subclasses AS c
            ON c.row_id = a.subclass_row_id

            WHERE a.level = ?
            AND (a.subclass_row_id IS NULL OR a.subclass_row_id = ?)
                        
            ORDER BY a.level, a.subclass_row_id, a.row_id`

    const [rows] = await db.query(query, [class_id, level, subclass_id], async (err, result) => {
      if (err) throw err;
    });

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//#endregion









//#region homebrew

// Get all species
app.get('/api/homebrew/species', authenticateHomebrewerJWT, async (req, res) => {
  let homebrew_row_id = req.user.homebrew_row_id;

  if (!!homebrew_row_id) {

    try {





      const [rows] = await db.query('SELECT * FROM species');
      res.json(rows);








    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
  else {
    res.status(401).json({ message: "Logged In User is not a homebrewer" });
  }
});



// Get all subspecies
app.get('/api/homebrew/subspecies/', authenticateHomebrewerJWT, async (req, res) => {
  let homebrew_row_id = req.user.homebrew_row_id;

  if (!!homebrew_row_id) {

    try {
      const [rows] = await db.query(
        `SELECT 

            a.row_id, a.name, a.description, 
            a.species_row_id, a.source_row_id, 
            b.name AS species_name, c.name AS source_name

            FROM subspecies AS a
            INNER JOIN species AS b
            ON b.row_id = a.species_row_id
            INNER JOIN sources AS c
            ON c.row_id = a.source_row_id`
      );
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
  else {
    res.status(401).json({ message: "Logged In User is not a homebrewer" });
  }
});




// Get all classes
app.get('/api/homebrew/class', authenticateHomebrewerJWT, async (req, res) => {
  let homebrew_row_id = req.user.homebrew_row_id;

  if (!!homebrew_row_id) {

    try {
      const [rows] = await db.query('SELECT * FROM classes');
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
  else {
    res.status(401).json({ message: "Logged In User is not a homebrewer" });
  }
});



// Get all subclasses
app.get('/api/homebrew/subclass/', authenticateJWT, async (req, res) => {
  let homebrew_row_id = req.user.homebrew_row_id;

  try {

    const query = `SELECT 

            a.row_id, a.name, a.description, 
            a.class_row_id, a.source_row_id, 
            b.name AS class_name, c.name AS source_name

            FROM subclasses AS a
            INNER JOIN classes AS b
            ON b.row_id = a.class_row_id
            INNER JOIN sources AS c
            ON c.row_id = a.source_row_id

            WHERE a.source_row_id = ?`


    const [rows] = await db.query(query, [homebrew_row_id], async (err, result) => {
      if (err) throw err;
    });

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// get one subclass
app.get('/api/homebrew/subclass/:row_id', authenticateJWT, async (req, res) => {
  let homebrew_row_id = req.user.homebrew_row_id;
  let row_id = +req.params.row_id;

  try {

    const query = `SELECT 

            a.row_id, a.name, a.description, 
            a.class_row_id, a.source_row_id, 
            b.name AS class_name, c.name AS source_name

            FROM subclasses AS a
            INNER JOIN classes AS b
            ON b.row_id = a.class_row_id
            INNER JOIN sources AS c
            ON c.row_id = a.source_row_id

            WHERE a.source_row_id = ? AND a.row_id = ?`


    const [rows] = await db.query(query, [homebrew_row_id, row_id], async (err, result) => {
      if (err) throw err;
    });

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// post subclass
app.post('/api/homebrew/subclass/', authenticateJWT, async (req, res) => {
  let homebrew_row_id = req.user.homebrew_row_id;

  try {

    let sql = `INSERT INTO subclasses (row_id, class_row_id, name, description, source_row_id) VALUES (?)`;

    const values = [[
      null,
      req.body.class_row_id,
      req.body.name,
      req.body.description,
      homebrew_row_id
    ]];

    const result = await db.query(sql, values);

    let subclass_row_id = result[0]["insertId"];


    let sql_class = `SELECT * FROM classes WHERE row_id = ?;`;

    const [c_rows] = await db.query(sql_class, [req.body.class_row_id], async (err, result) => {
      if (err) throw err;
    });

    let data = JSON.parse(c_rows[0].data);

    let subclass_levels = [...data.subclasslevels];


    let sql_sub = `INSERT INTO class_features (row_id, class_row_id, subclass_row_id, level, name, description, data) VALUES (?)`;


    for (let level of subclass_levels) {

      const values_sub = [[
        null,
        req.body.class_row_id,
        subclass_row_id,

        level,

        `level ${level} feature name`,
        `level ${level} feature description`,

        "{}"
      ]];


      const [sub_rows] = await db.query(sql_sub, values_sub, async (err, result) => {
        if (err) throw err;
      });

    }

    res.send(result);


  } catch (err) {
    res.status(500).json({ error: err.message });
  }

});

// put subclass
app.put('/api/homebrew/subclass/:row_id', authenticateJWT, async (req, res) => {
  let homebrew_row_id = req.user.homebrew_row_id;

  let row_id = req.body.row_id;
  let route_row_id = req.params.row_id;

  let name = req.body.name;
  let description = req.body.description;

  try {

    if (route_row_id == row_id) {

      const source = await db.query('SELECT source_row_id FROM subclasses WHERE row_id = ?', [row_id], async (err, results) => {
        if (err) throw err;
      });

      let source_row_id = source[0][0].source_row_id

      if (source_row_id == homebrew_row_id) {

        let sql = `UPDATE subclasses
               SET name = ?
               , description = ?

               WHERE row_id = ?;`;


        const result = await db.query(sql, [name, description, row_id], async (err, result) => {
          if (err) throw err;
        });

        res.send(result);
      } else {
        res.status(401).send('Invalid credentials');
      }
    } else {
      res.status(401).send('row id doesnt match');
    }

  } catch (err) {
    res.status(500).json({ error: err.message });
  }

});


// delete one subclass
app.delete('/api/homebrew/subclass/:row_id', authenticateJWT, async (req, res) => {

  try {
    let row_id = req.params.row_id;
    let homebrew_row_id = req.user.homebrew_row_id;


    // delete the subclass features
    const f_query = 'DELETE FROM class_features WHERE subclass_row_id = ?';
    const f_result = await db.query(f_query, [row_id], async (err, result) => {
      if (err) throw err;
    });


    // delete the subclass
    const query = 'DELETE FROM subclasses WHERE row_id = ? AND source_row_id = ?';
    const result = await db.query(query, [row_id, homebrew_row_id], async (err, result) => {
      if (err) throw err;
    });

    res.send(result);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




// Get spcific subclasses
app.get('/api/homebrew/class_features/:class_row_id/:subclass_row_id', authenticateJWT, async (req, res) => {
  try {
    // sanitize
    let class_id = req.params.class_row_id;
    let subclass_id = req.params.subclass_row_id;
    let homebrew_row_id = req.user.homebrew_row_id;

    const query = `SELECT 
            
            a.row_id, a.name, a.description, a.level,
            a.class_row_id, a.subclass_row_id,  a.data,
            b.name AS class_name, c.name AS subclass_name

            FROM class_features AS a
            
            INNER JOIN classes AS b
            ON b.row_id = a.class_row_id
            AND b.row_id = ?
            LEFT JOIN subclasses AS c
            ON c.row_id = a.subclass_row_id

            WHERE c.source_row_id = ?
            AND a.subclass_row_id = ?
                        
            ORDER BY a.level, a.row_id`

    const [rows] = await db.query(query, [class_id, homebrew_row_id, subclass_id], async (err, result) => {
      if (err) throw err;
    });

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



// post class feature
app.post('/api/homebrew/class_feature/', authenticateJWT, async (req, res) => {

  try {

    let sql = `INSERT INTO class_features (row_id, class_row_id, subclass_row_id, level, name, description, data) VALUES (?)`;

    const values = [[
      null,
      req.body.class_row_id,
      req.body.subclass_row_id,
      req.body.level,
      req.body.name,
      req.body.description,
      "{}"
    ]];

    const result = await db.query(sql, values);

    res.send(result);


  } catch (err) {
    res.status(500).json({ error: err.message });
  }

});





// put class feature
app.put('/api/homebrew/class_feature/:row_id', authenticateJWT, async (req, res) => {
  let homebrew_row_id = req.user.homebrew_row_id;

  let row_id = req.body.row_id;
  let route_row_id = req.params.row_id;

  let name = req.body.name;
  let description = req.body.description;


  try {

    if (route_row_id == row_id) {

      let permsQuery = `SELECT 
                        b.source_row_id 

                        FROM class_features AS a

                        INNER JOIN subclasses AS b
                        ON b.row_id = a.subclass_row_id
                        
                        WHERE a.row_id = ?`

      const source = await db.query(permsQuery, [row_id], async (err, results) => {
        if (err) throw err;
      });

      let source_row_id = source[0][0].source_row_id


      if (source_row_id == homebrew_row_id) {

        let sql = `UPDATE class_features
               SET name = ?
               , description = ?

               WHERE row_id = ?;`;

        const result = await db.query(sql, [name, description, row_id], async (err, result) => {
          if (err) throw err;
        });

        res.send(result);
      } else {
        res.status(401).send('Invalid credentials');
      }
    } else {
      res.status(401).send('row id doesnt match');
    }

  } catch (err) {
    res.status(500).json({ error: err.message });
  }

});




//#endregion




// Start server
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});