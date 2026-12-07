(() => {
  const inbox = 'khamallahnael25@gmail.com';
  const fallbackMakes = [
    'Acura','Alfa Romeo','Alpine','Aston Martin','Audi','Bentley','BMW','Bugatti','Buick','BYD','Cadillac','Caterham','Chery','Chevrolet','Chrysler','Citroën','Cupra','Dacia','Daewoo','Daihatsu','Dodge','DS Automobiles','Ferrari','Fiat','Fisker','Ford','Genesis','GMC','Great Wall','Honda','Hummer','Hyundai','Infiniti','Isuzu','Jaguar','Jeep','Kia','Koenigsegg','Lamborghini','Lancia','Land Rover','Lexus','Lincoln','Lotus','Lucid','Mahindra','Maserati','Mazda','McLaren','Mercedes-Benz','MG','Mini','Mitsubishi','Nissan','Opel','Pagani','Peugeot','Polestar','Pontiac','Porsche','RAM','Renault','Rimac','Rivian','Rolls-Royce','Rover','Saab','SEAT','Škoda','Smart','Subaru','Suzuki','Tesla','Toyota','Vauxhall','Volkswagen','Volvo','Wiesmann','XPeng'
  ];

  const clean = value => value.trim().replace(/\s+/g, ' ');
  const encode = value => encodeURIComponent(value);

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
    importMake.add(new Option('Autre marque (à préciser dans la description)', '__other__'));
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

  document.querySelectorAll('input[name="Position du volant"]').forEach(input => {
    input.addEventListener('change', () => {
      if (!input.checked) return;
      const allChoices = [...document.querySelectorAll('input[name="Position du volant"]')];
      if (input.value === 'Les deux') allChoices.filter(choice => choice !== input).forEach(choice => { choice.checked = false; });
      else allChoices.find(choice => choice.value === 'Les deux').checked = false;
      document.querySelector('[data-steering-status]')?.classList.remove('text-warning');
      document.querySelector('[data-steering-status]')?.replaceChildren();
    });
  });

  document.querySelectorAll('.rgt-contact-form').forEach(form => {
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const feedback = form.querySelector('.form-feedback');
      const submit = form.querySelector('[type="submit"]');
      feedback.className = 'form-feedback mt-3 mb-0';
      feedback.textContent = '';

      if (form.dataset.formKind === 'import') {
        const checked = [...form.querySelectorAll('input[name="Position du volant"]:checked')];
        if (!checked.length) {
          const steeringStatus = form.querySelector('[data-steering-status]');
          steeringStatus.textContent = 'Choisissez RHD, LHD ou « Les deux ». ';
          steeringStatus.classList.add('text-warning');
          checked[0]?.focus();
          return;
        }
        form.querySelector('[data-steering-status]').textContent = '';
      }

      const data = Object.fromEntries(new FormData(form).entries());
      if (form.dataset.formKind === 'import') {
        const make = data['Marque'] === '__other__' ? clean(data['Précision de la marque'] || '') : clean(data['Marque'] || '');
        const model = clean(data['Modèle'] || '');
        data['Marque'] = make;
        delete data['Précision de la marque'];
        data['_subject'] = 'IMPORT ' + make + ' ' + model;
        // FormData encodes multiple checked boxes as repeated values; combine them for the email.
        data['Position du volant'] = [...form.querySelectorAll('input[name="Position du volant"]:checked')].map(input => input.value === 'Les deux' ? 'Les deux (RHD et LHD)' : input.value).join(', ');
      } else {
        data['_subject'] = 'DEVIS / REPARATIONS ' + clean(data['Marque'] || '') + ' ' + clean(data['Modèle'] || '');
      }

      submit.disabled = true;
      submit.textContent = 'Envoi en cours…';
      try {
        const response = await fetch('https://formsubmit.co/ajax/' + encode(inbox), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(data)
        });
        const result = await response.json();
        if (!response.ok || result.success === 'false' || result.success === false) {
          throw new Error(result.message || 'Le service de courriel a refusé la demande.');
        }
        feedback.textContent = 'Votre demande a bien été envoyée. Merci, nous reviendrons vers vous.';
        feedback.classList.add('is-success');
        form.reset();
        if (form.dataset.formKind === 'import') {
          modelOptions.replaceChildren();
          importModel.placeholder = 'Choisissez une marque d’abord';
        }
      } catch (error) {
        feedback.textContent = 'L’envoi n’a pas abouti. Vérifiez votre connexion puis réessayez, ou contactez-nous par téléphone. (' + error.message + ')';
        feedback.classList.add('is-error');
      } finally {
        submit.disabled = false;
        submit.textContent = 'Envoyer ma demande';
      }
    });
  });
})();
