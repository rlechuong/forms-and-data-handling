import { body, validationResult, matchedData } from "express-validator";
import usersStorage from "../storages/usersStorage.js";

const alphaErr = "must only contain letters.";
const lengthErr = "must be between 1 and 10 characters.";
const formatErr = "must be properly formatted.";
const ageErr = "must be between 18 and 120";
const maxErr = "must be 200 characters maximum";

const validateUser = [
  body("firstName")
    .trim()
    .isAlpha()
    .withMessage(`First name ${alphaErr}`)
    .isLength({ min: 1, max: 10 })
    .withMessage(`First name ${lengthErr}`),
  body("lastName")
    .trim()
    .isAlpha()
    .withMessage(`Last name ${alphaErr}`)
    .isLength({ min: 1, max: 10 })
    .withMessage(`Last name ${lengthErr}`),
  body("email").trim().isEmail().withMessage(`Email ${formatErr}`),
  body("age")
    .optional({ values: "falsy" })
    .isInt({ min: 18, max: 120 })
    .withMessage(`Age ${ageErr}`),
  body("bio")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 200 })
    .withMessage(`Bio ${maxErr}`),
];

const usersListGet = (req, res) => {
  res.render("index", { title: "User List", users: usersStorage.getUsers() });
};

const usersCreateGet = (req, res) => {
  res.render("createUser", { title: "Create User" });
};

const usersCreatePost = [
  validateUser,
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("createUser", { title: "Create User", errors: errors.array() });
    }
    const { firstName, lastName, email, age, bio } = matchedData(req);
    usersStorage.addUser({ firstName, lastName, email, age, bio });
    res.redirect("/");
  },
];

const usersUpdateGet = (req, res) => {
  const user = usersStorage.getUser(req.params.id);
  res.render("updateUser", {
    title: "Update User",
    user: user,
  });
};

const usersUpdatePost = [
  validateUser,
  (req, res) => {
    const user = usersStorage.getUser(req.params.id);
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res
        .status(400)
        .render("updateUser", { title: "Update User", user: user, errors: errors.array() });
    }
    const { firstName, lastName, email, age, bio } = matchedData(req);
    usersStorage.updateUser(req.params.id, { firstName, lastName, email, age, bio });
    res.redirect("/");
  },
];

const usersDeletePost = (req, res) => {
  usersStorage.deleteUser(req.params.id);
  res.redirect("/");
};

const usersSearchGet = (req, res) => {
  const users = usersStorage.getUsers();
  const { searchName, searchEmail } = req.query;

  const searchResults = users.filter(
    (user) =>
      (searchEmail && user.email === searchEmail) ||
      (searchName &&
        `${user.firstName.toLowerCase()} ${user.lastName.toLowerCase()}` ===
          searchName.toLowerCase()),
  );

  res.render("search", { title: "Search Results", searchResults });
};

export {
  usersListGet,
  usersCreateGet,
  usersCreatePost,
  usersUpdateGet,
  usersUpdatePost,
  usersDeletePost,
  usersSearchGet,
};
