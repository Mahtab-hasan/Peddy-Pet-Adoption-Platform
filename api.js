const API_BASE_URL = "https://openapi.programming-hero.com/api/peddy/";

document.addEventListener("DOMContentLoaded", function () {
  fetchCategories();
  fetchAllPets();
  document
    .getElementById("sortPriceBtn")
    .addEventListener("click", function () {
      sortByPrice();
    });
  document.getElementById("closeModalBtn").addEventListener("click", () => {
    document.getElementById("petModal").classList.add("hidden");
  });

  document.getElementById("viewMoreBtn").addEventListener("click", () => {
    document
      .getElementById("adoptSection")
      .scrollIntoView({ behavior: "smooth" });
  });
});

function fetchData(callback) {
  const spinner = document.getElementById("loadingSpinner");
  spinner.style.display = "none";
  setTimeout(() => {
    spinner.style.display = "block";
    callback();
  }, 2000);
}

async function fetchCategories() {
  const response = await fetch(`${API_BASE_URL}categories`);
  const data = await response.json();
  const categories = data.categories;
  const categoryButtons = document.getElementById("categoryButtons");
  categories.forEach((category) => {
    const button = document.createElement("button");
    button.classList =
      "flex items-center justify-center border rounded-lg p-3 bg-gray-200 hover:bg-gray-300 transition-all duration-300 ease-in-out";
    button.onclick = () => fetchPetsByCategory(category.category);
    const icon = document.createElement("img");
    icon.src = category.category_icon;
    icon.alt = category.category;
    icon.className = "h-10 w-9";
    const text = document.createElement("span");
    text.innerText = category.category;
    button.appendChild(icon);
    button.appendChild(text);
    categoryButtons.appendChild(button);
  });
}

async function fetchAllPets() {
  const response = await fetch(`${API_BASE_URL}pets`);
  const data = await response.json();
  displayPets(data.pets, "All Pets");
}

async function fetchPetsByCategory(categoryName) {
  const response = await fetch(`${API_BASE_URL}category/${categoryName}`);
  const data = await response.json();
  displayPets(data.data, categoryName);
}

function adoptPet(button) {
  button.disabled = true;
  button.classList.add("bg-gray-400", "cursor-not-allowed");
  button.classList.remove("bg-green-500");
  button.textContent = "Adopted";
}

function displayPets(pets) {
  const petsGrid = document.getElementById("petsGrid");
  petsGrid.innerHTML = "";
  if (pets.length === 0) {
    petsGrid.classList.remove(
      "grid",
      "grid-cols-1",
      "md:grid-cols-2",
      "lg:grid-cols-3"
    );
    petsGrid.classList.add(
      "flex",
      "flex-col",
      "items-center",
      "justify-center",
      "h-full",
      "text-center"
    );
    petsGrid.innerHTML = `
            <div class="w-full py-20 bg-gray-200 rounded-md">
                <img src="images/error.webp" alt="No Information" class="w-32 h-32 mb-4 mx-auto">
                <h3 class="text-xl font-bold text-[#131313B3] mb-2">No Information Available</h3>
                <p class="text-[#131313B3] px-4">It is a long established fact that a reader will be distracted by the readable content of a page when looking at 
                its layout. The point of using Lorem Ipsum is that it has a.</p>
            </div>
        `;
    return;
  }
  petsGrid.classList.add(
    "grid",
    "grid-cols-1",
    "md:grid-cols-2",
    "lg:grid-cols-3"
  );
  petsGrid.classList.remove(
    "flex",
    "flex-col",
    "items-center",
    "justify-center",
    "h-full",
    "text-center"
  );
  pets.forEach((pet)=>{
    const petCard = `
        <div class="w-full border-[1px] rounded-lg p-2 mx-auto">
        <img src="${pet.image || "images/error.webp"}" alt="${pet.pet_name}" class="w-full object-cover rounded-md">
        <h3 class="text-lg md:text-xl text-black font-bold mt-4">${pet.pet_name}</h3>

        <p class="text-[#131313B3] text-sm md:text-base"><i class="fa-solid fa-table"></i> Breed: ${pet.breed || "N/A"}</p>
        <p class="text-[#131313B3] text-sm md:text-base"><i class="fa-solid fa-calendar-days"></i> Birth Date: ${pet.date_of_birth || "N/A"}</p>
        <p class="text-[#131313B3] text-sm md:text-base"><i class="fa-solid fa-venus"></i> Gender: ${pet.gender || "N/A"}</p>
        <p class="price text-[#131313B3] text-sm md:text-base"><i class="fa-solid fa-dollar-sign mb-4"></i> Price: $${pet.price || "N/A"}</p>
        <hr class="my-4">
        <div class="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-between">
            <button onclick="likePet('${pet.image}')" class="text-[#131313B3] border-[1px] border-[#0E7A81] px-3 py-2 rounded-lg w-full sm:w-auto hover:bg-[#36644d] hover:text-[white]"><i class="fa-regular fa-thumbs-up"></i></button>
            <button id="adoptBtn" onclick="adoptPet(this)" class="border-[1px] border-[#0E7A81] text-[#0E7A81] font-bold px-4 py-2 rounded w-full sm:w-auto hover:bg-[#36644d] hover:text-[white]">Adopt</button>
            <button onclick="viewDetails('${pet.petId}')" class="border-[1px] border-[#0E7A81] text-[#0E7A81] font-bold px-4 py-2 rounded w-full sm:w-auto hover:bg-[#36644d] hover:text-[white]">Details</button>
        </div>
    </div>
    `
    petsGrid.innerHTML += petCard;
  });
}

function likePet(image){
    const likedPetDisplay = document.getElementById("likedPetDisplay")
    const likedImage = document.createElement("img");
    likedImage.src = image;
    likedImage.alt ="Liked Pet";
    likedImage.className ="border-[1px] py-2 px-2 rounded-md";
    likedPetDisplay.appendChild(likedImage);
}

function sortByPrice(){
  const petsGrid = document.getElementById("petsGrid");
  if(!petsGrid){
    return;
  }
  const pets = Array.from(petsGrid.children).map((child) =>{
    const priceElement = child.querySelector(".price");
    const priceText = priceElement ? priceElement.innerText.replace("Price: $", ""): "0";
    const price = parseFloat(priceText) || 0 ;
    return{
      element: child,
      price: price,
    };
  });
  if(pets.length === 0){
    return;
  }
  pets.sort((a,b) => b.price - a.price);
  pets.forEach((pet) => petsGrid.appendChild(pet.element));
}

function viewDetails(petId){
  fetch(`${API_BASE_URL}pet/${petId}`)
  .then((response)=> response.json())
  .then((pet)=>{
    document.getElementById("modalImage").src = pet.petData.image || "images/placeholder.jpg";
    document.getElementById("modalName").innerText = pet.petData.pet_name;
    document.getElementById("modalBreed").innerText = pet.petData.breed || "N/A";
    document.getElementById("modalBirth").innerText = pet.petData.date_of_birth || "N/A";
    document.getElementById("modalGender").innerText = pet.petData.gender || "N/A";
    document.getElementById("modalPrice").innerText = `$${pet.petData.price || "N/A"}`;
    document.getElementById("modalVaccinationStatus").innerText = pet.petData.vaccinated_status || "N/A";
    document.getElementById("modalDetails").innerText = pet.petData.pet_details || "N/A";
    document.getElementById("petModal").classList.remove("hidden");
  });
}