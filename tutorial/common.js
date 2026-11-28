function setMainCodeVariant(variant) {
  const codeEl = document.querySelector('#generated-main-code code');
  if (!codeEl) return;

  const headerHome = '// lib/main.dart - Toan bo ma mau sinh ra tu Code Generator (Mac dinh: Vao Home khi startAtHome == true)';
  const headerLogin = '// lib/main.dart - Toan bo ma mau sinh ra tu Code Generator (Bat dau o Login)';
  const headerRegister = '// lib/main.dart - Toan bo ma mau sinh ra tu Code Generator (Bat dau o Register)';
  const headerHomeStraight = '// lib/main.dart - Toan bo ma mau sinh ra tu Code Generator (Chọn: Vào thẳng Home – Bỏ qua Login/Register)';

  const lines = [
    headerHome,
    "import 'package:flutter/material.dart';",
    "import 'package:flutter_riverpod/flutter_riverpod.dart';",
    "import 'screens/home_screen.dart';",
    "import 'screens/login_screen.dart';",
    "import 'screens/register_screen.dart';",
    "import 'services/session_service.dart';",
    "import 'providers/theme_provider.dart';",
    "import 'utils/app_theme.dart';",
    '',
    'void main() async {',
    '  WidgetsFlutterBinding.ensureInitialized();',
    '',
    '  final bool isLoggedIn = await SessionService.isLoggedIn();',
    '',
    '  runApp(',
    '    ProviderScope(',
    '      child: MyApp(',
    '        startAtHome: isLoggedIn,',
    '        startAtRegister: false, // ☑ Bat (true) = Bat dau o Register | Tinh (false) = Bat dau o Login',
    '      ),',
    '    ),',
    '  );',
    '}',
    '',
    'class MyApp extends ConsumerWidget {',
    '  final bool startAtHome;',
    '  final bool startAtRegister;',
    '',
    '  const MyApp({super.key, required this.startAtHome, this.startAtRegister = false});',
    '',
    '  @override',
    '  Widget build(BuildContext context, WidgetRef ref) {',
    '    final themeMode = ref.watch(themeProvider);',
    '',
    '    return MaterialApp(',
    "      title: 'Art Gallery Manager',",
    '      debugShowCheckedModeBanner: false,',
    '      themeMode: themeMode,',
    '      theme: AppTheme.lightTheme,',
    '      darkTheme: AppTheme.darkTheme,',
    '      home: startAtHome',
    '          ? const HomeScreen()',
    '          : (startAtRegister ? const RegisterScreen() : const LoginScreen()),',
    '    );',
    '  }',
    '}',
    ''
  ];

  let code = lines.join('\n');

  if (variant === 'login') {
    code = code.split(headerHome).join(headerLogin);
  } else if (variant === 'register') {
    code = code.split(headerHome).join(headerRegister);
    code = code.replace('startAtRegister: false,', 'startAtRegister: true,');
  } else if (variant === 'home') {
    const homeLines = [
      '// lib/main.dart - Toan bo ma mau sinh ra tu Code Generator (Chọn: Vào thẳng Home – Bỏ qua Login/Register)',
      "import 'package:flutter/material.dart';",
      "import 'package:flutter_riverpod/flutter_riverpod.dart';",
      "import 'screens/home_screen.dart';",
      "import 'providers/theme_provider.dart';",
      "import 'utils/app_theme.dart';",
      '',
      'void main() async {',
      '  WidgetsFlutterBinding.ensureInitialized();',
      '  runApp(',
      '    ProviderScope(',
      '      child: MyApp(',
      '        startAtHome: true, // ☑ Chọn: Vào thẳng Home – Bỏ qua Login/Register',
      '      ),',
      '    ),',
      '  );',
      '}',
      '',
      'class MyApp extends ConsumerWidget {',
      '  final bool startAtHome;',
      '',
      '  const MyApp({super.key, required this.startAtHome});',
      '',
      '  @override',
      '  Widget build(BuildContext context, WidgetRef ref) {',
      '    final themeMode = ref.watch(themeProvider);',
      '',
      '    return MaterialApp(',
      "      title: 'Art Gallery Manager',",
      '      debugShowCheckedModeBanner: false,',
      '      themeMode: themeMode,',
      '      theme: AppTheme.lightTheme,',
      '      darkTheme: AppTheme.darkTheme,',
      '      home: const HomeScreen(),',
      '    );',
      '  }',
      '}',
      ''
    ];
    code = homeLines.join('\n');
  }

  codeEl.innerText = code;

  const statusEl = document.getElementById('main-code-variant-status');
  if (statusEl) {
    statusEl.innerText = variant === 'home'
      ? 'Vào thẳng Home'
      : (variant === 'login' ? 'Bắt đầu ở Login' : 'Bắt đầu ở Register');
  }
}

function getModels() {
  if (!Array.isArray(window.__models)) {
    try {
      const raw = window.localStorage.getItem('codegen_models');
      window.__models = raw ? JSON.parse(raw) : [];
    } catch (e) {
      window.__models = [];
    }
  }
  return window.__models;
}

function saveModels() {
  try {
    window.localStorage.setItem('codegen_models', JSON.stringify(getModels()));
  } catch (e) {}
}

function cleanIdent(s) {
  return String(s).replace(/[^a-zA-Z0-9_]/g, '');
}

function getModelFields() {
  const models = getModels();
  if (!models.length) return [];
  const userModel = models.filter(function (m) { return /user/i.test(m.name); })[0] || models[0];
  return userModel.fields;
}

function createModel() {
  const input = document.getElementById('model-create-name-input');
  let name = input ? cleanIdent(input.value.trim()) : '';
  if (!name) return;
  name = name.charAt(0).toUpperCase() + name.slice(1);
  const models = getModels();
  if (input) input.value = '';
  if (models.some(function (m) { return m.name === name; })) return;
  models.push({ name: name, fields: [] });
  saveModels();
  renderModelsList();
  generateModelCode();
}

function renderModelsList() {
  const container = document.getElementById('models-list');
  if (!container) return;
  const models = getModels();
  if (models.length === 0) {
    container.innerHTML = '<p style="margin:0; opacity:0.8;">Chưa có model nào — nhập tên model và bấm nút <strong>🆕 Tạo Model</strong>.</p>';
    return;
  }
  let html = '';
  models.forEach(function (m) {
    const clean = m.name.replace(/[^a-zA-Z0-9]/g, '_');
    html += '<div class="db-table-card" data-model="' + m.name + '">';
    html += '  <div class="db-table-title">Model: ' + m.name + '</div>';
    html += '  <div class="gen-actions">';
    html += '    <input type="text" class="model-field-name-input" placeholder="Nhập tên trường (VD: title)" />';
    html += '    <select class="model-field-type-input">';
    ['String', 'int', 'double', 'bool', 'DateTime', 'List<String>'].forEach(function (t) {
      html += '      <option value="' + t + '"' + (t === 'String' ? ' selected' : '') + '>' + t + '</option>';
    });
    html += '    </select>';
    html += '    <label style="display:flex; align-items:center; gap:6px;"><input type="checkbox" class="model-field-private-input" /> <span>Private</span></label>';
    html += '    <button type="button" class="gen-btn" onclick="addModelFieldToCard(this)">➕ Thêm Trường</button>';
    html += '  </div>';
    html += '  <div class="db-fields-list" id="model-fields-list-' + clean + '"></div>';
    html += '</div>';
  });
  container.innerHTML = html;
  models.forEach(function (m) { renderModelFieldsList(m.name); });
}

function renderModelFieldsList(modelName) {
  const clean = modelName.replace(/[^a-zA-Z0-9]/g, '_');
  const container = document.getElementById('model-fields-list-' + clean);
  if (!container) return;
  const m = getModels().filter(function (x) { return x.name === modelName; })[0];
  if (!m) return;
  if (m.fields.length === 0) {
    container.innerHTML = '<p style="margin:0; opacity:0.8;">Chưa có trường nào — nhập tên trường + chọn kiểu dữ liệu rồi bấm <strong>➕ Thêm Trường</strong>.</p>';
    return;
  }
  let html = '';
  m.fields.forEach(function (f, i) {
    html += '<div class="db-field-row">';
    html += '  <span style="flex:1 1 180px;">' + (f.isPrivate ? '🔒 ' : '') + f.name + ' <em>(' + f.type + ')</em></span>';
    html += '  <button type="button" class="gen-btn gen-btn-danger" onclick="deleteModelField(\'' + m.name + '\', ' + i + ')">🗑 Xóa</button>';
    html += '</div>';
  });
  container.innerHTML = html;
}

function addModelFieldToCard(btn) {
  const card = btn.closest('.db-table-card');
  if (!card) return;
  const modelName = card.getAttribute('data-model');
  const nameInput = card.querySelector('.model-field-name-input');
  const typeInput = card.querySelector('.model-field-type-input');
  const privateInput = card.querySelector('.model-field-private-input');
  const name = nameInput ? cleanIdent(nameInput.value.trim()) : '';
  if (!name) return;
  const m = getModels().filter(function (x) { return x.name === modelName; })[0];
  if (!m) return;
  m.fields.push({
    name: name,
    type: typeInput && typeInput.value ? typeInput.value : 'String',
    isPrivate: privateInput ? privateInput.checked : false
  });
  if (nameInput) nameInput.value = '';
  if (privateInput) privateInput.checked = false;
  saveModels();
  renderModelFieldsList(modelName);
  generateModelCode();
}

function deleteModelField(modelName, index) {
  const m = getModels().filter(function (x) { return x.name === modelName; })[0];
  if (!m) return;
  m.fields.splice(index, 1);
  saveModels();
  renderModelFieldsList(modelName);
  generateModelCode();
}

function modelFieldFromMapExpr(type, key) {
  const col = 'map["' + key + '"]';
  if (type === 'int') return '(' + col + ' as num?)?.toInt() ?? 0';
  if (type === 'double') return '(' + col + ' as num?)?.toDouble() ?? 0.0';
  if (type === 'bool') return '((' + col + ' as bool?) ?? false)';
  if (type === 'DateTime') return 'DateTime.tryParse(' + col + '?.toString() ?? \'\') ?? DateTime.now()';
  if (type === 'List<String>') return 'List<String>.from((' + col + ' as List?) ?? const [])';
  return '(' + col + ' ?? "") as String';
}

function generateModelCode() {
  const models = getModels();
  const out = [];
  if (models.length === 0) {
    out.push('// Chưa có model nào. Hãy tạo model ở mục 1 rồi bấm Sinh mã Model.');
  }
  models.forEach(function (m, mi) {
    if (mi > 0) out.push('');
    out.push('// ===== lib/models/' + providerSnakeCase(m.name) + '.dart =====');
    out.push('class ' + m.name + ' {');
    out.push('  final int? id;');
    m.fields.forEach(function (f) {
      const effName = f.isPrivate ? '_' + f.name : f.name;
      out.push('  final ' + f.type + ' ' + effName + ';');
    });
    out.push('');
    out.push('  ' + m.name + '({');
    out.push('    this.id,');
    m.fields.forEach(function (f, idx) {
      const effName = f.isPrivate ? '_' + f.name : f.name;
      out.push('    required this.' + effName + (idx < m.fields.length - 1 ? ',' : ';'));
    });
    out.push('  });');
    out.push('');
    out.push('  Map<String, dynamic> toMap() {');
    out.push('    final map = <String, dynamic>{');
    m.fields.forEach(function (f) {
      const effName = f.isPrivate ? '_' + f.name : f.name;
      out.push('      "' + f.name + '": ' + effName + ',');
    });
    out.push('    if (id != null) map["id"] = id;');
    out.push('    return map;');
    out.push('  }');
    out.push('');
    out.push('  factory ' + m.name + '.fromMap(Map<String, dynamic> map) {');
    out.push('    return ' + m.name + '(');
    out.push('      id: map["id"] as int?,');
    m.fields.forEach(function (f) {
      const effName = f.isPrivate ? '_' + f.name : f.name;
      out.push('      ' + effName + ': ' + modelFieldFromMapExpr(f.type, f.name) + ',');
    });
    out.push('    );');
    out.push('  }');
    out.push('');
    out.push('  ' + m.name + ' copyWith({');
    out.push('    int? id,');
    m.fields.forEach(function (f, idx) {
      const effName = f.isPrivate ? '_' + f.name : f.name;
      out.push('    ' + f.type + '? ' + effName + (idx < m.fields.length - 1 ? ',' : ');'));
    });
    out.push('    return ' + m.name + '(');
    out.push('      id: id ?? this.id,');
    m.fields.forEach(function (f) {
      const effName = f.isPrivate ? '_' + f.name : f.name;
      out.push('      ' + effName + ': ' + effName + ' ?? this.' + effName + (f !== m.fields[m.fields.length - 1] ? ',' : ');'));
    });
    out.push('    );');
    out.push('  }');
    out.push('}');
  });
  out.push('');

  const codeEl = document.querySelector('#generated-model-code code');
  if (codeEl) codeEl.innerText = out.join(String.fromCharCode(10));
  const statusEl = document.getElementById('generated-model-status');
  if (statusEl) {
    statusEl.innerText = models.length
      ? 'Đã sinh ' + models.length + ' model: ' + models.map(function (m) { return m.name; }).join(', ')
      : 'Chưa có model nào';
  }
}

function modelToTableName(modelName) {
  const base = modelName.endsWith('Model') ? modelName.slice(0, -5) : modelName;
  const snake = providerSnakeCase(base);
  return snake.endsWith('s') ? snake : snake + 's';
}

function modelFieldToSqlType(type) {
  if (type === 'int' || type === 'bool') return 'INTEGER';
  if (type === 'double') return 'REAL';
  return 'TEXT';
}

function getDbTables() {
  const out = [];
  getModels().forEach(function (m) {
    const t = modelToTableName(m.name);
    if (out.indexOf(t) === -1) out.push(t);
  });
  return out;
}

function getDbFields() {
  const out = [];
  getModels().forEach(function (m) {
    const table = modelToTableName(m.name);
    out.push({ table: table, name: 'id', type: 'INTEGER', pk: true });
    m.fields.forEach(function (f) {
      out.push({
        table: table,
        name: f.name.replace(/^_+/, ''),
        type: modelFieldToSqlType(f.type),
        pk: false
      });
    });
  });
  return out;
}

function renderDbTablesList() {
  const container = document.getElementById('db-tables-list');
  if (!container) return;
  const models = getModels();
  if (models.length === 0) {
    container.innerHTML = '<p style="margin:0; opacity:0.8;">Chưa có model nào — hãy tạo model ở <strong>Bước 2</strong> trước, bảng sẽ tự động sinh ra ở đây.</p>';
    renderProviderModelOptions();
    return;
  }
  let html = '';
  models.forEach(function (m) {
    const table = modelToTableName(m.name);
    const fields = getDbFields().filter(function (f) { return f.table === table; });
    html += '<div class="db-table-card" data-table="' + table + '">';
    html += '  <div class="db-table-title">Bảng: ' + table + ' <span style="font-weight:400; opacity:0.75;">(từ model ' + m.name + ')</span></div>';
    html += '  <div class="db-fields-list">';
    fields.forEach(function (f) {
      html += '<div class="db-field-row">';
      html += '  <span style="flex:1 1 180px;">' + f.name + ' <em>(' + f.type + ')</em></span>';
      if (f.pk) html += '  <span class="db-field-pk">KHÓA CHÍNH</span>';
      html += '</div>';
    });
    html += '  </div>';
    html += '</div>';
  });
  container.innerHTML = html;
  renderProviderModelOptions();
}

// Các hàm cũ giữ lại để không lỗi nếu HTML còn gọi, nhưng không dùng nhập tay nữa
function addDbTable() {}
function addDbField() {}
function renderDbFieldsList() {}
function renameDbField() {}
function retypeDbField() {}
function deleteDbField() {}
function createDbTable() {
  renderDbTablesList();
  generateDatabaseHelperCode();
}

function generateDatabaseHelperCode() {
  const dbNameInput = document.getElementById('db-name-input');
  const dbName = dbNameInput && dbNameInput.value ? dbNameInput.value : 'exam_app.db';
  const versionInput = document.getElementById('db-version-input');
  const version = versionInput && versionInput.value ? versionInput.value : '1';
  const tables = getDbTables();
  const unlockUser = document.getElementById('db-unlock-user');
  const unlocked = unlockUser ? unlockUser.checked : false;
  const fields = getDbFields();
  const fieldsByTable = {};
  tables.forEach(function (t) { fieldsByTable[t] = []; });
  fields.forEach(function (f) { if (fieldsByTable[f.table]) fieldsByTable[f.table].push(f); });
  const modelFields = getModelFields();
  const effFieldName = function (base) {
    const f = modelFields.filter(function (x) { return x.name === base; })[0];
    const n = f ? (f.isPrivate ? '_' + f.name : f.name) : base;
    return n;
  };
  const uField = effFieldName('username');
  const eField = effFieldName('email');
  const pField = effFieldName('password');
  const uCol = uField.charAt(0) === '_' ? uField.slice(1) : uField;
  const pCol = pField.charAt(0) === '_' ? pField.slice(1) : pField;
  const eCol = eField.charAt(0) === '_' ? eField.slice(1) : eField;
  const cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  const sing = function (t) { return (t.length > 1 && t.endsWith('s')) ? t.slice(0, -1) : t; };

  const NL = String.fromCharCode(10);
  const out = [];
  out.push("// lib/utils/database_helper.dart - Toan bo ma mau sinh ra tu Code Generator Database Helper");
  out.push("import 'dart:convert';");
  out.push("import 'package:flutter/foundation.dart';");
  out.push("import 'package:flutter/services.dart' show rootBundle;");
  out.push("import 'package:path/path.dart';");
  out.push("import 'package:sqflite/sqflite.dart';");
  out.push("import 'package:sqflite_common_ffi/sqflite_ffi.dart';");
  out.push("import 'package:sqflite_common_ffi_web/sqflite_ffi_web.dart';");
  out.push('');
  out.push('class DatabaseHelper {');
  out.push("  static const String _dbName = '" + dbName + "';");
  out.push('  static const int _dbVersion = ' + version + ';');
  out.push('  static final List<String> tableNames = ' + JSON.stringify(tables) + ';');
  out.push('  static final DatabaseHelper instance = DatabaseHelper._internal();');
  out.push('  DatabaseHelper._internal();');
  out.push('');
  out.push('  Database? _database;');
  out.push('');
  out.push('  Future<Database> get database async {');
  out.push('    if (_database != null) return _database!;');
  out.push('    _database = await _initDatabase();');
  out.push('    return _database!;');
  out.push('  }');
  out.push('');
  out.push('  Future<Database> _initDatabase() async {');
  out.push('    if (kIsWeb) {');
  out.push('      final dbFactory = databaseFactoryFfiWeb;');
  out.push('      return await dbFactory.openDatabase(');
  out.push('        _dbName,');
  out.push('        options: OpenDatabaseOptions(');
  out.push('          version: _dbVersion,');
  out.push('          onCreate: _onCreate,');
  out.push('        ),');
  out.push('      );');
  out.push('    } else {');
  out.push('      final dbPath = await getDatabasesPath();');
  out.push('      final path = join(dbPath, _dbName);');
  out.push('      return await openDatabase(');
  out.push('        path,');
  out.push('        version: _dbVersion,');
  out.push('        onCreate: _onCreate,');
  out.push('      );');
  out.push('    }');
  out.push('  }');
  out.push('');
  out.push('  Future<void> _onCreate(Database db, int version) async {');
  out.push('    // Tao cac bang duoc nhap trong Code Generator');
  const pkNameByTable = {};
  tables.forEach(function (t) {
    const pk = (fieldsByTable[t] || []).filter(function (f) { return f.pk; })[0];
    pkNameByTable[t] = pk ? pk.name : 'id';
  });
  tables.forEach(function (t) {
    const tFields = fieldsByTable[t] || [];
    const cols = [];
    if (!tFields.some(function (f) { return f.pk; })) {
      cols.push('id INTEGER PRIMARY KEY AUTOINCREMENT');
    }
    tFields.forEach(function (f) {
      cols.push(f.name + ' ' + f.type + (f.pk ? (f.type === 'INTEGER' ? ' PRIMARY KEY AUTOINCREMENT' : ' PRIMARY KEY') : ''));
    });
    out.push('    // Tao bang: ' + t);
    out.push("    await db.execute('''");
    out.push('      CREATE TABLE ' + t + ' (');
    cols.forEach(function (line, i) {
      out.push('        ' + line + (i < cols.length - 1 ? ',' : ''));
    });
    out.push('      )');
    out.push("    ''';");
  });
  out.push('  }');
  out.push('');
  out.push('  // =========================================================================');
  out.push('  // CRUD TUẦN HÒA CHO CÁC BẢNG ĐƯỢC SINH');
  out.push('  // =========================================================================');
  tables.forEach(function (t) {
    const base = cap(sing(t));
    out.push('  // CRUD cho bang: ' + t);
    out.push('  Future<List<Map<String, dynamic>>> getAll' + cap(t) + '() async {');
    out.push('    final db = await database;');
    out.push("    return await db.query('" + t + "', orderBy: '" + pkNameByTable[t] + " DESC');");
    out.push('  }');
    out.push('');
    out.push('  Future<int> insert' + base + '(Map<String, dynamic> itemMap) async {');
    out.push('    final db = await database;');
    out.push("    return await db.insert('" + t + "', itemMap);");
    out.push('  }');
    out.push('');
    out.push('  Future<int> delete' + base + '(int id) async {');
    out.push('    final db = await database;');
    out.push("    return await db.delete('" + t + "', where: '" + pkNameByTable[t] + " = ?', whereArgs: [id]);");
    out.push('  }');
    out.push('');
    out.push('  Future<int> update' + base + '(int id, Map<String, dynamic> itemMap) async {');
    out.push('    final db = await database;');
    out.push("    return await db.update('" + t + "', itemMap, where: '" + pkNameByTable[t] + " = ?', whereArgs: [id]);");
    out.push('  }');
    out.push('');
  });
  out.push('  // =========================================================================');
  out.push('  // BỘ HÀM AUTH: DÙNG KHI ĐÃ TÍCH "MỞ KHÓA BẢNG CHO USER"');
  out.push('  // =========================================================================');
  if (unlocked) {
    out.push('  // 1. Kiểm tra username đã tồn tại chưa (dùng cho Register)');
    out.push('  Future<bool> isUsernameExists(String username) async {');
    out.push('    final db = await database;');
    out.push('    final res = await db.query(');
    out.push("      'users',");
    out.push("      where: '" + uCol + " = ?',");
    out.push('      whereArgs: [username.trim()],');
    out.push('    );');
    out.push('    return res.isNotEmpty;');
    out.push('  }');
    out.push('');
    out.push('  // 2. Đăng ký user mới (ghi vào bảng users)');
    out.push('  Future<int> registerUser(Map<String, dynamic> userMap) async {');
    out.push('    final db = await database;');
    out.push('    return await db.insert(');
    out.push("      'users',");
    out.push('      userMap,');
    out.push('    );');
    out.push('  }');
    out.push('');
    out.push('  // 3. Đăng nhập: trả về thông tin user nếu hợp lệ, null nếu sai');
    out.push('  Future<Map<String, dynamic>?> loginUser(String username, String password) async {');
    out.push('    final db = await database;');
    out.push('    final res = await db.query(');
    out.push("      'users',");
    out.push("      where: '" + uCol + " = ? AND " + pCol + " = ?',");
    out.push('      whereArgs: [username.trim(), password.trim()],');
    out.push('    );');
    out.push('    if (res.isNotEmpty) return res.first;');
    out.push('    return null;');
    out.push('  }');
    out.push('');
    out.push('  // 4. Kiểm tra user có hợp lệ không (dùng cho Check User / Auth)');
    out.push('  Future<bool> checkUser(String username, String password) async {');
    out.push('    final db = await database;');
    out.push('    final res = await db.query(');
    out.push("      'users',");
    out.push("      where: '" + uCol + " = ?',");
    out.push('      whereArgs: [username.trim()],');
    out.push('    );');
    out.push('    if (res.isEmpty) return false;');
    out.push('    final user = res.first;');
    out.push('    return user["' + pCol + '"] == password;');
    out.push('  }');
  }
  out.push('}');
  out.push('');

  const codeEl = document.querySelector('#generated-db-code code');
  if (codeEl) codeEl.innerText = out.join(NL);
  const statusEl = document.getElementById('db-helper-status');
  if (statusEl) statusEl.innerText = 'Đã sinh mã DatabaseHelper từ database ' + dbName + ' version ' + version + ' với ' + tables.length + ' bảng';
}

function generateAuthCode() {
  const modelFields = getModelFields();
  const effFieldName = function (base) {
    const f = modelFields.filter(function (x) { return x.name === base; })[0];
    const n = f ? (f.isPrivate ? '_' + f.name : f.name) : base;
    return n;
  };
  const uField = effFieldName('username');
  const eField = effFieldName('email');
  const pField = effFieldName('password');
  const uCol = uField.charAt(0) === '_' ? uField.slice(1) : uField;
  const pCol = pField.charAt(0) === '_' ? pField.slice(1) : pField;
  const NL = String.fromCharCode(10);
  const out = [];
  out.push("// lib/utils/auth_user.dart - Toan bo ma mau sinh ra tu Code Generator Auth (Login / Register / Check User)");
  out.push("import 'package:sqflite/sqflite.dart';");
  out.push('');
  out.push('Future<Map<String, dynamic>?> loginUser(String username, String password) async {');
  out.push('  final db = await DatabaseHelper.instance.database;');
  out.push('  final res = await db.query(');
  out.push("    'users',");
  out.push("    where: '" + uCol + " = ? AND " + pCol + " = ?',");
  out.push('    whereArgs: [username.trim(), password.trim()],');
  out.push('  );');
  out.push('  if (res.isNotEmpty) return res.first;');
  out.push('  return null;');
  out.push('}');
  out.push('');
  out.push('Future<bool> checkUser(String username, String password) async {');
  out.push('  final db = await DatabaseHelper.instance.database;');
  out.push('  final res = await db.query(');
  out.push("    'users',");
  out.push("    where: '" + uCol + " = ?',");
  out.push('    whereArgs: [username.trim()],');
  out.push('  );');
  out.push('  if (res.isEmpty) return false;');
  out.push('  final user = res.first;');
  out.push('  return user["' + pCol + '"] == password;');
  out.push('}');
  out.push('');
  out.push('Future<bool> isUsernameExists(String username) async {');
  out.push('  final db = await DatabaseHelper.instance.database;');
  out.push('  final res = await db.query(');
  out.push("    'users',");
  out.push("    where: '" + uCol + " = ?',");
  out.push('    whereArgs: [username.trim()],');
  out.push('  );');
  out.push('  return res.isNotEmpty;');
  out.push('}');
  out.push('');
  out.push('Future<int> registerUser(Map<String, dynamic> userMap) async {');
  out.push('  final db = await DatabaseHelper.instance.database;');
  out.push('  return await db.insert(');
  out.push("    'users',");
  out.push('    userMap,');
  out.push('  );');
  out.push('}');
  out.push('');

  const codeEl = document.querySelector('#generated-auth-code code');
  if (codeEl) codeEl.innerText = out.join(NL);
  const statusEl = document.getElementById('generated-auth-status');
  if (statusEl) statusEl.innerText = 'Đã sinh mã Auth (Login / Register / Check User) từ các trường: ' + uField + ', ' + eField + ', ' + pField;
}

function renderProviderModelOptions() {
  const select = document.getElementById('provider-model-select');
  if (!select) return;
  const current = select.value;
  const models = getModels();
  select.innerHTML = '';
  if (models.length === 0) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = '-- Chưa có model ở Bước 2 --';
    select.add(opt);
    return;
  }
  models.forEach(function (m) {
    const opt = document.createElement('option');
    opt.value = m.name;
    opt.textContent = m.name + '  →  bảng ' + modelToTableName(m.name);
    select.add(opt);
  });
  if (current && models.some(function (m) { return m.name === current; })) {
    select.value = current;
  }
}

function providerSnakeCase(name) {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
}

function generateProviderCode() {
  const select = document.getElementById('provider-model-select');
  const models = getModels();
  let modelName = (select && select.value) ? select.value : (models[0] ? models[0].name : 'GeneratedModel');
  modelName = cleanIdent(modelName) || 'GeneratedModel';
  modelName = modelName.charAt(0).toUpperCase() + modelName.slice(1);

  const table = modelToTableName(modelName);
  const cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  const sing = function (t) { return (t.length > 1 && t.endsWith('s')) ? t.slice(0, -1) : t; };
  const dbBase = cap(sing(table));
  const modelSnake = providerSnakeCase(modelName);
  const base = modelName.endsWith('Model') ? modelName.slice(0, -5) : modelName;
  const providerClass = base + 'Notifier';
  const providerFile = providerSnakeCase(base) + '_provider';

  const NL = String.fromCharCode(10);
  const out = [];
  out.push('// lib/providers/' + providerFile + '.dart - Sinh từ Code Generator (Bước 4)');
  out.push("import 'package:riverpod_annotation/riverpod_annotation.dart';");
  out.push("import '../utils/database_helper.dart';");
  out.push("import '../models/" + modelSnake + ".dart';");
  out.push('');
  out.push('// Dòng bắt buộc: liên kết file sinh mã tự động (.g.dart)');
  out.push("part '" + providerFile + ".g.dart';");
  out.push('');
  out.push('// Annotation @riverpod: tự động sinh ra ' + providerClass.charAt(0).toLowerCase() + providerClass.slice(1) + 'Provider');
  out.push('@riverpod');
  out.push('class ' + providerClass + ' extends _$' + providerClass + ' {');
  out.push('  // build() async: Riverpod tự quản lý trạng thái Loading/Error/Data');
  out.push('  @override');
  out.push('  Future<List<' + modelName + '>> build() async {');
  out.push('    final rawData = await DatabaseHelper.instance.getAll' + cap(table) + '();');
  out.push('    return rawData.map((e) => ' + modelName + '.fromMap(e)).toList();');
  out.push('  }');
  out.push('');
  out.push('  // Thêm một ' + modelName + ' mới');
  out.push('  Future<void> add' + dbBase + '(' + modelName + ' item) async {');
  out.push('    await DatabaseHelper.instance.insert' + dbBase + '(item.toMap());');
  out.push('    ref.invalidateSelf();');
  out.push('    await future;');
  out.push('  }');
  out.push('');
  out.push('  // Cập nhật ' + modelName + ' theo ID');
  out.push('  Future<void> update' + dbBase + '(' + modelName + ' item) async {');
  out.push('    if (item.id == null) return;');
  out.push('    await DatabaseHelper.instance.update' + dbBase + '(item.id!, item.toMap());');
  out.push('    ref.invalidateSelf();');
  out.push('    await future;');
  out.push('  }');
  out.push('');
  out.push('  // Xóa ' + modelName + ' theo ID');
  out.push('  Future<void> delete' + dbBase + '(int id) async {');
  out.push('    await DatabaseHelper.instance.delete' + dbBase + '(id);');
  out.push('    ref.invalidateSelf();');
  out.push('    await future;');
  out.push('  }');
  out.push('}');
  out.push('');

  const codeEl = document.querySelector('#generated-provider-code code');
  if (codeEl) codeEl.innerText = out.join(NL);
  const statusEl = document.getElementById('generated-provider-status');
  if (statusEl) {
    statusEl.innerText = models.length
      ? 'Đã sinh ' + providerClass + ' cho model ' + modelName + ' (bảng ' + table + '). Chạy build_runner để sinh ' + providerFile + '.g.dart'
      : 'Chưa có model nào — hãy tạo model ở Bước 2';
  }
}

function copyCode(btn) {
  const wrapper = btn.closest('.code-wrapper');
  const codeEl = wrapper ? wrapper.querySelector('pre code') : null;
  if (!codeEl) return;

  navigator.clipboard.writeText(codeEl.innerText).then(() => {
    const oldText = btn.innerText;
    btn.innerText = 'Đã copy';
    btn.style.backgroundColor = '#3fb950';
    btn.style.color = '#000';
    setTimeout(() => {
      btn.innerText = oldText;
      btn.style.backgroundColor = '';
      btn.style.color = '';
    }, 1600);
  });
}

function filterPageContent(query) {
  const q = query.trim().toLowerCase();
  const blocks = document.querySelectorAll('.card, .code-wrapper, .table-wrap, .callout, .step-box, .def');
  if (!q) {
    blocks.forEach((b) => (b.style.display = ''));
    return;
  }
  blocks.forEach((b) => {
    const text = b.innerText.toLowerCase();
    b.style.display = text.includes(q) ? '' : 'none';
  });
}

function toggleNavGroup(header) {
  const group = header.closest('.nav-group');
  if (group) {
    group.classList.toggle('collapsed');
    
    // Lưu trạng thái đóng/mở vào localStorage theo tên nhóm
    try {
      const groupName = header.getAttribute('data-group') || header.innerText.trim();
      const savedState = JSON.parse(localStorage.getItem('sidebar_group_state') || '{}');
      savedState[groupName] = group.classList.contains('collapsed');
      localStorage.setItem('sidebar_group_state', JSON.stringify(savedState));
    } catch (e) {
      console.warn('Cannot save sidebar state:', e);
    }
  }
}


document.addEventListener('DOMContentLoaded', function () {
  if (document.getElementById('models-list')) renderModelsList();
  if (document.getElementById('db-tables-list')) renderDbTablesList();
  if (document.getElementById('provider-model-select')) renderProviderModelOptions();
});
