/**
 * Deneme Kulübü ödeme formunun kuralları.
 * Ödeme sayfası ve sunucu aynı dosyayı kullanır; ikisi ayrı kural uygulamasın.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OVD_DENEME_FORM = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var MAX_STUDENTS = 10;
  var GRADES = [
    { productId: 'deneme3', value: '3', label: '3. sınıf' },
    { productId: 'deneme4', value: '4', label: '4. sınıf' },
    { productId: 'deneme5', value: '5', label: '5. sınıf' },
    { productId: 'deneme6', value: '6', label: '6. sınıf' },
    { productId: 'deneme7', value: '7', label: '7. sınıf' },
    { productId: 'denemeLgs', value: '8', label: '8. sınıf (LGS)' },
    { productId: 'deneme9', value: '9', label: '9. sınıf' },
    { productId: 'deneme10', value: '10', label: '10. sınıf' },
    { productId: 'deneme11', value: '11', label: '11. sınıf' },
    { productId: 'denemeYks', value: '12', label: '12. sınıf / mezun (YKS)' }
  ];

  function gradeOf(productId) {
    return GRADES.filter(function (g) { return g.productId === productId; })[0] || null;
  }

  function clean(value, max) {
    return String(value == null ? '' : value)
      .replace(/[·|]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max || 160);
  }

  function digits(value) {
    return String(value || '').replace(/\D/g, '');
  }

  function fullName(value) {
    return clean(value, 120).split(' ').length >= 2;
  }

  /** Sepetteki her deneme kulübü adedi bir öğrencidir (2 adet = 2 kardeş). */
  function clubUnits(items) {
    var out = [];
    (Array.isArray(items) ? items : []).forEach(function (item) {
      var grade = item && gradeOf(item.id);
      if (!grade) return;
      var qty = Math.max(1, Math.min(5, parseInt(item.qty, 10) || 1));
      for (var i = 0; i < qty; i += 1) out.push(grade);
    });
    return out;
  }

  /**
   * @returns {{ ok: boolean, details: object|null, error: string, field: string }}
   * Sepette deneme kulübü yoksa ok:true, details:null döner; diğer alıcılardan ek bilgi istenmez.
   */
  function check(raw, items, parentName) {
    var units = clubUnits(items);
    if (!units.length) return { ok: true, details: null, error: '', field: '' };
    function fail(error, field) {
      return { ok: false, details: null, error: error, field: field || '' };
    }
    if (units.length > MAX_STUDENTS) return fail('Tek ödemede en fazla ' + MAX_STUDENTS + ' öğrenci kaydedilebilir.');
    if (!raw || typeof raw !== 'object' || !Array.isArray(raw.students)) {
      return fail('Öğrenci ve teslimat bilgileri eksik. Lütfen ödeme sayfasını yenileyip formu doldurun.');
    }
    if (raw.students.length !== units.length) {
      return fail('Sepetinizdeki her Deneme Kulübü için bir öğrenci bilgisi girilmelidir. Lütfen sayfayı yenileyin.');
    }
    if (!fullName(parentName)) return fail('Veli adını ve soyadını birlikte yazın.', 'parentName');

    var students = [];
    for (var i = 0; i < units.length; i += 1) {
      var s = raw.students[i] || {};
      var unit = units[i];
      var who = units.length > 1 ? i + 1 + '. öğrenci: ' : '';
      if (!fullName(s.name)) return fail(who + 'Öğrencinin adını ve soyadını birlikte yazın.', 'studentName' + i);
      if (!clean(s.grade)) return fail(who + 'Öğrencinin sınıfını seçin.', 'studentGrade' + i);
      if (clean(s.grade) !== unit.value) {
        return fail(
          who + 'Seçtiğiniz sınıf, sepetteki paketle aynı değil (paket: ' + unit.label + '). Sınıfı düzeltin ya da sepetten doğru paketi seçin.',
          'studentGrade' + i
        );
      }
      if (clean(s.phone) && digits(s.phone).length < 10) {
        return fail(who + 'Öğrenci telefonu eksik görünüyor. Düzeltin ya da boş bırakın.', 'studentPhone' + i);
      }
      students.push({ product_id: unit.productId, name: clean(s.name, 120), grade: unit.value, phone: clean(s.phone, 30) });
    }

    var a = raw.address || {};
    var address = {
      neighborhood: clean(a.neighborhood, 80),
      line1: clean(a.line1, 240),
      district: clean(a.district, 60),
      city: clean(a.city, 60)
    };
    if (!address.city) return fail('İl yazın.', 'city');
    if (!address.district) return fail('İlçe yazın.', 'district');
    if (!address.neighborhood) return fail('Mahalle yazın.', 'neighborhood');
    if (address.line1.length < 5 || !/\d/.test(address.line1)) {
      return fail('Cadde/sokak, bina ve daire numarasını yazın.', 'addressLine1');
    }
    if (clean(raw.alt_phone) && digits(raw.alt_phone).length < 10) {
      return fail('Yedek telefon eksik görünüyor. Düzeltin ya da boş bırakın.', 'altPhone');
    }
    return {
      ok: true,
      error: '',
      field: '',
      details: { address: address, students: students, alt_phone: clean(raw.alt_phone, 30), cargo_note: clean(raw.cargo_note, 160) }
    };
  }

  /** Panelde ve CRM'de görünen okunur satır. */
  function studentText(details) {
    return 'Öğrenci: ' + details.students.map(function (s) {
      return s.name + ' (' + gradeOf(s.product_id).label + ')';
    }).join(' + ');
  }

  return { GRADES: GRADES, gradeOf: gradeOf, clubUnits: clubUnits, check: check, studentText: studentText };
});
