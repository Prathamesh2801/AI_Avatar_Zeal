import Male from "./assets/gender/male.jpg";
import Female from "./assets/gender/female.jpg";

// Every file in assets/templates/<gender>/<id>.jpg is a template: the file name
// is the `template_id` sent to the server, so the server needs its full-size
// art under the same id (Target/<id>.jpg). These are ~720px previews only.
// To add one: drop the file in and name its animal below.
const files = import.meta.glob("./assets/templates/*/*.jpg", {
  eager: true,
  import: "default",
});

const ANIMALS = {
  101: "Leopard", 102: "Barasingha", 103: "Sloth bear", 104: "Hornbill", 105: "Tiger",
  106: "Leopard", 107: "Sloth bear", 108: "Spotted deer", 109: "Langur", 110: "Tiger",
  201: "Tiger", 202: "Hornbill", 203: "Sloth bear", 204: "Barasingha", 205: "Leopard",
  206: "Spotted deer", 207: "Sloth bear", 208: "Tiger", 209: "Leopard", 210: "Langur",
};

/** @type {{ id: number, gender: string, name: string, image: string }[]} */
export const templates = Object.entries(files)
  .map(([path, image]) => {
    const [gender, file] = path.split("/").slice(-2);
    const id = parseInt(file, 10);
    return { id, gender, name: ANIMALS[id] ?? "", image };
  })
  .sort((a, b) => a.id - b.id);

// The two choices on the gender screen. `id` is the folder name above.
export const genders = [
  { id: "male", label: "Male", image: Male },
  { id: "female", label: "Female", image: Female },
];
