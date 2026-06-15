# Ajaia Docs

A lightweight collaborative document workspace built with Laravel + React.

## What is included
- user login with seeded demo accounts
- document creation, editing, and save flow
- basic rich-text formatting (bold, italic, underline, heading, bullets)
- upload support for .txt and .md content
- download the doc in PDF Format
- simple owner-driven document sharing

## Local setup
1. composer install
2. copy .env.example .env
3. php artisan key:generate
4. php artisan migrate
5. php artisan db:seed
6. npm install
7. php artisan serve
8. npm run dev



Open http://127.0.0.1:8000/

## Project Folder Drive Link 
https://drive.google.com/drive/folders/1zO1T2-TyvYf52n7rVTFgtirKrP-r0Qf_?usp=sharing


## Sample Video Link
## Under SampleVideo Folder
https://drive.google.com/drive/folders/1zO1T2-TyvYf52n7rVTFgtirKrP-r0Qf_?usp=sharing


## Demo credentials
- owner@test.com / password
- editor@test.com / password

## Verification
- php artisan test
- npm run build

## Notes
This is intentionally scoped as a practical product slice for the assignment. Full real-time collaboration and enterprise-grade sharing are intentionally out of scope for this timebox.
