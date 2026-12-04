import Male from "./assets/male.jpg";
import Female from "./assets/female.jpg";

/**
 * The templates a guest can pick.
 *
 * `id` is the contract with the server: it is sent as `template_id`, and the
 * backend must have a template under that id (FRONTEND_OVERVIEW.md §5). `image` is only the
 * card shown in the app — use a downsized copy of the same art (~1100px JPG),
 * never the full-size print file.
 *
 * Convention: male 1xx, female 2xx.
 *
 * @type {{ id: number, name: string, image: string }[]}
 */
export const templates = [
  { id: 101, name: "Male driver", image: Male },
  { id: 201, name: "Female driver", image: Female },
];
