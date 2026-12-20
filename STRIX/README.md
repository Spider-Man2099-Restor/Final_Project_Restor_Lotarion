# STRIX

A responsive pickleball paddle storefront and local store-management demo built with HTML, CSS, and vanilla JavaScript.

## Run locally

From this folder, run `php -S 127.0.0.1:8000` and open `http://127.0.0.1:8000`. Checkout requires PHP to execute `php/transaction.php`; a static server can display the pages but cannot place orders. The shop, product pages, bag, and admin area also share browser `localStorage`.

## Demo flows

- Browse and filter paddles in **Shop**, open a product, choose a grip option, and add it to your bag.
- Adjust quantities in the bag and place a demo order. Checkout does not collect payment.
- Create a local user account, save favorite paddles, and find them on your account page.
- Open **Store admin** in the footer and sign in with `admin@strix.local` / `strix23`.
- Update stock, add or remove products, and review or update order statuses.
- Product and campaign image areas are neutral placeholders. Replace them with your own local assets when ready.

User accounts and favorites are stored in the current browser; password verifiers are hashed locally. The user and admin sign-ins and browser storage are for a classroom demo only, not production authentication or persistence.
