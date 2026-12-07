(() => {
  const recipient = 'rgt.works@outlook.fr';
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
  const importOtherModel = document.getElementById('importOtherModel');
  const makeStatus = document.querySelector('[data-make-status]');
  const modelStatus = document.querySelector('[data-model-status]');
  let modelRequestId = 0;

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
      const requestId = ++modelRequestId;
      importModel.replaceChildren(new Option('Chargement des modèles…', ''));
      importModel.disabled = true;
      importModel.required = true;
      importModel.hidden = false;
      importOtherModel.value = '';
      importOtherModel.hidden = true;
      importOtherModel.required = false;
      importOtherMake.hidden = importMake.value !== '__other__';
      importOtherMake.required = importMake.value === '__other__';
      if (!importMake.value) {
        importModel.replaceChildren(new Option('Choisissez d’abord une marque', ''));
        modelStatus.textContent = 'Choisissez une marque pour afficher les modèles.';
        return;
      }
      if (importMake.value === '__other__') {
        importModel.hidden = true;
        importModel.disabled = true;
        importModel.required = false;
        importOtherModel.hidden = false;
        importOtherModel.required = true;
        modelStatus.textContent = 'Saisissez le modèle recherché.';
        return;
      }
      modelStatus.textContent = 'Recherche des modèles de ' + importMake.value + '…';
      try {
        const response = await fetch('https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMake/' + encode(importMake.value) + '?format=json');
        if (!response.ok) throw new Error('Catalogue indisponible');
        const data = await response.json();
        if (requestId !== modelRequestId) return;
        const models = [...new Set((data.Results || []).map(item => item.Model_Name).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
        importModel.replaceChildren(new Option('Sélectionnez un modèle', ''));
        models.forEach(model => importModel.add(new Option(model, model)));
        importModel.add(new Option('Autre modèle (saisie libre)', '__other__'));
        importModel.disabled = false;
        importModel.required = true;
        modelStatus.textContent = models.length ? 'Sélectionnez un modèle dans la liste ou choisissez « Autre modèle ».' : 'Aucun modèle dans le catalogue. Saisissez-le manuellement.';
      } catch {
        if (requestId !== modelRequestId) return;
        importModel.replaceChildren(new Option('Catalogue indisponible — saisie libre', '__other__'));
        importModel.disabled = false;
        importModel.required = true;
        importModel.value = '__other__';
        importModel.dispatchEvent(new Event('change'));
        modelStatus.textContent = 'Le catalogue ne répond pas. Saisissez le modèle dans le champ ci-dessous.';
      }
    });
    importModel.addEventListener('change', () => {
      const manualEntry = importModel.value === '__other__';
      importOtherModel.hidden = !manualEntry;
      importOtherModel.required = manualEntry;
      if (!manualEntry) importOtherModel.value = '';
      if (manualEntry) importOtherModel.focus();
    });
    formResetForImport();
  }

  function formResetForImport() {
    const form = document.querySelector('.rgt-contact-form[data-form-kind="import"]');
    form?.addEventListener('reset', () => {
      importOtherMake.hidden = true;
      importOtherMake.required = false;
      importOtherModel.hidden = true;
      importOtherModel.required = false;
      importModel.disabled = true;
      importModel.hidden = false;
      importModel.replaceChildren(new Option('Choisissez d’abord une marque', ''));
      modelStatus.textContent = 'Choisissez une marque pour afficher les modèles.';
    });
  }

  function configureAdditionalVehiclePicker(formKind) {
    const form = document.querySelector('.rgt-contact-form[data-form-kind="' + formKind + '"]');
    if (!form) return;
    const makeSelect = form.querySelector('[name="Marque"]');
    const otherMake = form.querySelector('[name="Précision de la marque"]');
    const modelSelect = form.querySelector('[name="Modèle"]');
    const otherModel = form.querySelector('[name="Précision du modèle"]');
    const makeStatus = form.querySelector('[data-make-status]');
    const modelStatus = form.querySelector('[data-model-status]');
    let requestId = 0;

    function showMakes(makes) {
      makeSelect.replaceChildren(new Option('Sélectionnez une marque', ''));
      [...new Set(makes)].sort((a, b) => a.localeCompare(b, 'fr')).forEach(make => {
        makeSelect.add(new Option(make, make));
      });
      makeSelect.add(new Option('Autre marque (saisie libre)', '__other__'));
    }

    showMakes(fallbackMakes);
    makeStatus.textContent = 'Liste de marques de secours affichée.';
    fetch('https://vpic.nhtsa.dot.gov/api/vehicles/GetMakesForVehicleType/car?format=json')
      .then(response => {
        if (!response.ok) throw new Error('Catalogue indisponible');
        return response.json();
      })
      .then(data => {
        const makes = (data.Results || []).map(item => item.MakeName).filter(Boolean);
        if (makes.length) {
          showMakes(makes);
          makeStatus.textContent = 'Marques chargées. Choisissez « Autre marque » si la vôtre manque.';
        }
      })
      .catch(() => {
        makeStatus.textContent = 'Catalogue indisponible : choisissez une marque de secours ou saisissez-la.';
      });

    makeSelect.addEventListener('change', async () => {
      const currentRequest = ++requestId;
      modelSelect.replaceChildren(new Option('Chargement des modèles…', ''));
      modelSelect.disabled = true;
      modelSelect.required = true;
      modelSelect.hidden = false;
      otherMake.hidden = makeSelect.value !== '__other__';
      otherMake.required = makeSelect.value === '__other__';
      otherModel.hidden = true;
      otherModel.required = false;
      otherModel.value = '';

      if (!makeSelect.value) {
        modelSelect.replaceChildren(new Option('Choisissez d’abord une marque', ''));
        modelStatus.textContent = 'Choisissez une marque pour afficher les modèles.';
        return;
      }
      if (makeSelect.value === '__other__') {
        modelSelect.hidden = true;
        modelSelect.disabled = true;
        modelSelect.required = false;
        otherModel.hidden = false;
        otherModel.required = true;
        modelStatus.textContent = 'Saisissez le modèle recherché.';
        return;
      }

      modelStatus.textContent = 'Recherche des modèles de ' + makeSelect.value + '…';
      try {
        const response = await fetch('https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMake/' + encode(makeSelect.value) + '?format=json');
        if (!response.ok) throw new Error('Catalogue indisponible');
        const data = await response.json();
        if (currentRequest !== requestId) return;
        const models = [...new Set((data.Results || []).map(item => item.Model_Name).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
        modelSelect.replaceChildren(new Option('Sélectionnez un modèle', ''));
        models.forEach(model => modelSelect.add(new Option(model, model)));
        modelSelect.add(new Option('Autre modèle (saisie libre)', '__other__'));
        modelSelect.disabled = false;
        modelSelect.required = true;
        modelStatus.textContent = models.length ? 'Sélectionnez un modèle ou choisissez « Autre modèle ».' : 'Aucun modèle listé : choisissez « Autre modèle ». ';
      } catch {
        if (currentRequest !== requestId) return;
        modelSelect.replaceChildren(new Option('Saisie libre (catalogue indisponible)', '__other__'));
        modelSelect.disabled = false;
        modelSelect.required = true;
        modelSelect.value = '__other__';
        modelSelect.dispatchEvent(new Event('change'));
        modelStatus.textContent = 'Catalogue indisponible : saisissez le modèle dans le champ ci-dessous.';
      }
    });

    modelSelect.addEventListener('change', () => {
      const manualEntry = modelSelect.value === '__other__';
      otherModel.hidden = !manualEntry;
      otherModel.required = manualEntry;
      if (!manualEntry) otherModel.value = '';
      if (manualEntry) otherModel.focus();
    });
  }

  configureAdditionalVehiclePicker('repair');
  configureAdditionalVehiclePicker('custom');

  function vehicleField(data, fieldName, manualFieldName) {
    const value = data.get(fieldName);
    return clean(value === '__other__' ? data.get(manualFieldName) || '' : value || '');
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

  document.querySelectorAll('.rgt-contact-form').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const feedback = form.querySelector('.form-feedback');
      const data = new FormData(form);
      let subject;
      let body;
      const checked = [...form.querySelectorAll('input[name="Position du volant - choix"]:checked')];

      if (form.dataset.formKind === 'import') {
        if (!checked.length) {
          const steeringStatus = form.querySelector('[data-steering-status]');
          steeringStatus.textContent = 'Choisissez RHD, LHD ou « Les deux ». ';
          steeringStatus.classList.add('text-warning');
          return;
        }
        form.querySelector('[data-steering-status]').textContent = '';
      }

      if (form.dataset.formKind === 'import') {
        const make = vehicleField(data, 'Marque', 'Précision de la marque');
        const model = vehicleField(data, 'Modèle', 'Précision du modèle');
        const steering = checked.length === 2 || checked[0].value === 'Les deux'
          ? 'Les deux (RHD et LHD)'
          : checked.map(input => input.value).join(', ');
        const fields = [
          ['Nom et prénom', data.get('Nom et prénom')],
          ['E-mail', data.get('email')],
          ['Marque', make],
          ['Modèle', model],
          ['Période souhaitée', data.get('Période souhaitée')],
          ['Kilométrage souhaité', data.get('Kilométrage souhaité')],
          ['Budget souhaité', clean(data.get('Budget souhaité') || '') || 'Non renseigné'],
          ['Position du volant', steering],
          ['Description complémentaire', clean(data.get('Description complémentaire') || '') || 'Non renseignée']
        ];
        subject = 'IMPORT ' + make + ' ' + model;
        body = fields.map(([label, value]) => label + ' : ' + value).join('\n');
      } else if (form.dataset.formKind === 'repair') {
        const photos = [...(form.querySelector('[name="Photo de la carte grise"]')?.files || [])];
        const fields = [
          ['Nom', data.get('Nom')],
          ['Prénom', data.get('Prénom')],
          ['E-mail', data.get('email')],
          ['Téléphone', clean(data.get('Téléphone') || '') || 'Non renseigné'],
          ['Marque', vehicleField(data, 'Marque', 'Précision de la marque')],
          ['Modèle', vehicleField(data, 'Modèle', 'Précision du modèle')],
          ['Année', data.get('Année')],
          ['Immatriculation', data.get('Immatriculation')],
          ['Travaux souhaités', data.get('Travaux souhaités')],
          ['Photo(s) de la carte grise', photos.length ? photos.map(file => file.name).join(', ') + ' — à joindre manuellement au brouillon' : 'Non jointe']
        ];
        subject = 'DEVIS / REPARATIONS ' + vehicleField(data, 'Marque', 'Précision de la marque') + ' ' + vehicleField(data, 'Modèle', 'Précision du modèle');
        body = fields.map(([label, value]) => label + ' : ' + value).join('\n');
      } else {
        const fields = [
          ['Nom', data.get('Nom')],
          ['Prénom', data.get('Prénom')],
          ['Marque', vehicleField(data, 'Marque', 'Précision de la marque')],
          ['Modèle', vehicleField(data, 'Modèle', 'Précision du modèle')],
          ['Année', data.get('Année')],
          ['Immatriculation', data.get('Immatriculation')],
          ['Modifications souhaitées', data.get('Modifications souhaitées')]
        ];
        subject = 'CUSTOM ' + vehicleField(data, 'Marque', 'Précision de la marque') + ' ' + vehicleField(data, 'Modèle', 'Précision du modèle');
        body = fields.map(([label, value]) => label + ' : ' + value).join('\n');
      }

      feedback.className = 'form-feedback mt-3 mb-0';
      const photoSelected = form.dataset.formKind === 'repair' && form.querySelector('[name="Photo de la carte grise"]')?.files.length;
      feedback.textContent = photoSelected
        ? 'Votre messagerie va s’ouvrir avec la demande préremplie. Ajoutez la photo sélectionnée en pièce jointe, puis appuyez sur « Envoyer ». '
        : 'Votre messagerie va s’ouvrir avec la demande préremplie. Vérifiez le message puis appuyez sur « Envoyer ». ';
      feedback.classList.add('is-success');
      const mailto = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      const fallbackLink = document.createElement('a');
      fallbackLink.href = mailto;
      fallbackLink.className = 'text-white d-inline-block mt-2';
      fallbackLink.textContent = 'Si votre messagerie ne s’ouvre pas, cliquez ici.';
      feedback.append(document.createElement('br'), fallbackLink);
      window.location.href = mailto;
    });
  });
})();
