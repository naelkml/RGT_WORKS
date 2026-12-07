(() => {
  const fallbackMakes = [
    'Acura','Alfa Romeo','Alpine','Aston Martin','Audi','Bentley','BMW','Bugatti','Buick','BYD','Cadillac','Caterham','Chery','Chevrolet','Chrysler','Citroën','Cupra','Dacia','Daewoo','Daihatsu','Dodge','DS Automobiles','Ferrari','Fiat','Fisker','Ford','Genesis','GMC','Great Wall','Honda','Hummer','Hyundai','Infiniti','Isuzu','Jaguar','Jeep','Kia','Koenigsegg','Lamborghini','Lancia','Land Rover','Lexus','Lincoln','Lotus','Lucid','Mahindra','Maserati','Mazda','McLaren','Mercedes-Benz','MG','Mini','Mitsubishi','Nissan','Opel','Pagani','Peugeot','Polestar','Pontiac','Porsche','RAM','Renault','Rimac','Rivian','Rolls-Royce','Rover','Saab','SEAT','Škoda','Smart','Subaru','Suzuki','Tesla','Toyota','Vauxhall','Volkswagen','Volvo','Wiesmann','XPeng'
  ];

  const clean = value => value.trim().replace(/\s+/g, ' ');

  document.querySelectorAll('[data-open-form]').forEach(button => {
    button.addEventListener('click', () => {
      const formSection = document.getElementById(button.dataset.openForm);
      if (!formSection) return;
      formSection.hidden = false;
      formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      formSection.querySelector('input:not([type="hidden"]),select,textarea')?.focus({ preventScroll: true });
    });
  });

  document.querySelectorAll('[data-close-form]').forEach(button => {
    button.addEventListener('click', () => {
      const section = button.closest('.contact-form-wrap');
      if (section) section.hidden = true;
    });
  });

  const importMake = document.getElementById('importMake');
  const importOtherMake = document.getElementById('importOtherMake');
  const importModel = document.getElementById('importModel');
  const modelOptions = document.getElementById('importModelOptions');
  const makeStatus = document.querySelector('[data-make-status]');
  const modelStatus = document.querySelector('[data-model-status]');

  function setMakeOptions(makes, message) {
    importMake.replaceChildren(new Option('Sélectionnez une marque', ''));
    [...new Set(makes)].sort((a, b) => a.localeCompare(b, 'fr')).forEach(make => {
      importMake.add(new Option(make, make));
    });
    importMake.add(new Option('Autre marque (à préciser)', '__other__'));
    makeStatus.textContent = message;
  }

  if (importMake) {
    setMakeOptions(fallbackMakes, 'Liste de secours affichée. Les modèles peuvent être saisis librement si besoin.');
    fetch('https://vpic.nhtsa.dot.gov/api/vehicles/GetMakesForVehicleType/car?format=json')
      .then(response => {
        if (!response.ok) throw new Error('Catalogue indisponible');
        return response.json();
      })
      .then(data => {
        const makes = (data.Results || []).map(item => item.MakeName).filter(Boolean);
        if (makes.length) setMakeOptions(makes, 'Marques chargées depuis le catalogue automobile public.');
      })
      .catch(() => {
        makeStatus.textContent = 'Catalogue indisponible pour le moment : choisissez une marque dans la liste ou « Autre marque ». ';
      });

    importMake.addEventListener('change', async () => {
      modelOptions.replaceChildren();
      importModel.value = '';
      importOtherMake.hidden = importMake.value !== '__other__';
      importOtherMake.required = importMake.value === '__other__';
      if (!importMake.value) {
        importModel.placeholder = 'Choisissez une marque d’abord';
        modelStatus.textContent = 'Vous pouvez saisir un modèle absent de la liste.';
        return;
      }
      if (importMake.value === '__other__') {
        importModel.placeholder = 'Saisissez le modèle';
        modelStatus.textContent = 'Saisissez le modèle recherché.';
        return;
      }
      importModel.placeholder = 'Chargement des modèles…';
      modelStatus.textContent = 'Recherche des modèles de ' + importMake.value + '…';
      try {
        const response = await fetch('https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMake/' + encode(importMake.value) + '?format=json');
        if (!response.ok) throw new Error('Catalogue indisponible');
        const data = await response.json();
        const models = [...new Set((data.Results || []).map(item => item.Model_Name).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
        models.forEach(model => modelOptions.add(new Option(model, model)));
        modelStatus.textContent = models.length ? 'Liste des modèles chargée. Vous pouvez aussi saisir un autre modèle.' : 'Aucun modèle listé : saisissez le modèle recherché.';
      } catch {
        modelStatus.textContent = 'Liste des modèles indisponible : saisissez le modèle recherché.';
      }
      importModel.placeholder = 'Choisissez ou saisissez un modèle';
    });
    formResetForImport();
  }

  function formResetForImport() {
    const form = document.querySelector('.rgt-contact-form[data-form-kind="import"]');
    form?.addEventListener('reset', () => {
      importOtherMake.hidden = true;
      importOtherMake.required = false;
      importModel.placeholder = 'Choisissez une marque d’abord';
      modelOptions.replaceChildren();
    });
  }

  document.querySelectorAll('input[name="Position du volant - choix"]').forEach(input => {
    input.addEventListener('change', () => {
      if (!input.checked) return;
      const allChoices = [...document.querySelectorAll('input[name="Position du volant - choix"]')];
      if (input.value === 'Les deux') allChoices.filter(choice => choice !== input).forEach(choice => { choice.checked = false; });
      else allChoices.find(choice => choice.value === 'Les deux').checked = false;
      document.querySelector('[data-steering-status]')?.classList.remove('text-warning');
      document.querySelector('[data-steering-status]')?.replaceChildren();
    });
  });

  const sentKind = new URLSearchParams(window.location.search).get('sent');
  if (sentKind) {
    const sentForm = document.querySelector('.rgt-contact-form[data-form-kind="' + sentKind + '"]');
    const sentSection = sentForm?.closest('.contact-form-wrap');
    if (sentForm && sentSection) {
      sentSection.hidden = false;
      const feedback = sentForm.querySelector('.form-feedback');
      feedback.textContent = 'Votre demande a bien été envoyée. Merci, nous reviendrons vers vous.';
      feedback.classList.add('is-success');
      window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
      setTimeout(() => sentSection.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    }
  }

  document.querySelectorAll('.rgt-contact-form').forEach(form => {
    form.addEventListener('submit', async event => {
      if (form.dataset.formKind === 'import') {
        const checked = [...form.querySelectorAll('input[name="Position du volant - choix"]:checked')];
        if (!checked.length) {
          event.preventDefault();
          const steeringStatus = form.querySelector('[data-steering-status]');
          steeringStatus.textContent = 'Choisissez RHD, LHD ou « Les deux ». ';
          steeringStatus.classList.add('text-warning');
          return;
        }
        form.querySelector('[data-steering-status]').textContent = '';
      }

      if (form.dataset.formKind === 'import') {
        const makeSelect = form.querySelector('[name="Marque"]');
        const otherMake = form.querySelector('[name="Précision de la marque"]');
        const make = makeSelect.value === '__other__' ? clean(otherMake.value) : clean(makeSelect.value);
        const model = clean(form.querySelector('[name="Modèle"]').value);
        if (makeSelect.value === '__other__') makeSelect.add(new Option(make, make, true, true));
        makeSelect.value = make;
        otherMake.disabled = true;
        form.querySelector('[data-steering-value]').value = [...form.querySelectorAll('input[name="Position du volant - choix"]:checked')]
          .map(input => input.value === 'Les deux' ? 'Les deux (RHD et LHD)' : input.value).join(', ');
        form.querySelectorAll('input[name="Position du volant - choix"]').forEach(input => { input.disabled = true; });
        form.querySelector('[name="_subject"]').value = 'IMPORT ' + make + ' ' + model;
      } else {
        form.querySelector('[name="_subject"]').value = 'DEVIS / REPARATIONS ' + clean(form.querySelector('[name="Marque"]').value) + ' ' + clean(form.querySelector('[name="Modèle"]').value);
      }
      form.querySelector('[name="_next"]').value = window.location.origin + window.location.pathname + '?sent=' + form.dataset.formKind;
    });
  });
})();
