-- ----------------------------
-- 用户扩展信息表
-- ----------------------------
CREATE TABLE tb_user_ext (
    id                      BIGINT(20)      NOT NULL                   COMMENT '主键',
    user_id                 BIGINT(20)      NOT NULL                   COMMENT '用户ID',
    tenant_id               VARCHAR(20)     DEFAULT '000000'           COMMENT '租户编号',
    college                 VARCHAR(100)    DEFAULT ''                 COMMENT '学院',
    major                   VARCHAR(100)    DEFAULT ''                 COMMENT '专业',
    class_name              VARCHAR(50)     DEFAULT ''                 COMMENT '班级',
    student_no              VARCHAR(50)     DEFAULT ''                 COMMENT '学号/工号',
    job_title               VARCHAR(50)     DEFAULT ''                 COMMENT '职称（教师）',
    identity_tag            VARCHAR(200)    DEFAULT ''                 COMMENT '身份标签（如班委，JSON数组）',
    volunteer_required      INT             DEFAULT 0                  COMMENT '志愿时长要求（小时）',
    volunteer_completed     DECIMAL(10,2)   DEFAULT 0.00               COMMENT '已完成志愿时长（小时）',
    score_moral_base        DECIMAL(10,2)   DEFAULT 0.00               COMMENT '德育基础分',
    score_moral_extra       DECIMAL(10,2)   DEFAULT 0.00               COMMENT '德育附加分',
    score_intellectual_base DECIMAL(10,2)   DEFAULT 0.00               COMMENT '智育基础分',
    score_intellectual_extra DECIMAL(10,2)  DEFAULT 0.00               COMMENT '智育附加分',
    score_physical_base     DECIMAL(10,2)   DEFAULT 0.00               COMMENT '体育基础分',
    score_physical_extra    DECIMAL(10,2)   DEFAULT 0.00               COMMENT '体育附加分',
    score_other             DECIMAL(10,2)   DEFAULT 0.00               COMMENT '其他加分',
    score_total             DECIMAL(10,2)   DEFAULT 0.00               COMMENT '综测总分',
    create_dept             BIGINT(20)      DEFAULT NULL               COMMENT '创建部门',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '创建时间',
    update_by               BIGINT(20)      DEFAULT NULL               COMMENT '更新者',
    update_time             DATETIME                                   COMMENT '更新时间',
    del_flag                CHAR(1)         DEFAULT '0'                COMMENT '删除标志（0代表存在 1代表删除）',
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_id (user_id)
) ENGINE=InnoDB COMMENT='用户扩展信息表';

-- ----------------------------
-- 题目表
-- ----------------------------
create table tb_problem
(
    id            bigint                         not null comment '题目ID'
        primary key,
    tenant_id     varchar(20)   default '000000' null comment '租户编号',
    title         varchar(200)                   not null comment '题目标题',
    description   longtext                       null comment '题目描述',
    input_format  text                           null comment '输入格式说明',
    output_format text                           null comment '输出格式说明',
    sample_input  text                           null comment '样例输入',
    sample_output text                           null comment '样例输出',
    hint          text                           null comment '提示信息',
    difficulty    tinyint       default 1        null comment '难度等级（1简单 2中等 3困难）',
    time_limit    int           default 1000     null comment '时间限制（毫秒）',
    memory_limit  int           default 128      null comment '内存限制（MB）',
    submit_count  int           default 0        null comment '提交总次数',
    accept_count  int           default 0        null comment '通过总次数',
    accept_rate   decimal(5, 2) default 0.00     null comment '通过率（百分比）',
    problem_type  char          default '1'      null comment '题目类型（1系统题库 2个人题库）',
    creator_id    bigint                         null comment '创建者ID（教师）',
    status        char          default '0'      null comment '状态（0待审核 1已通过 2已拒绝/未发起审核）',
    audit_user_id bigint                         null comment '审核人ID',
    audit_reason  varchar(500)                   null comment '审核意见',
    audit_time    datetime                       null comment '审核时间',
    create_dept   bigint                         null comment '创建部门',
    create_by     bigint                         null comment '创建者',
    create_time   datetime                       null comment '创建时间',
    update_by     bigint                         null comment '更新者',
    update_time   datetime                       null comment '更新时间',
    del_flag      char          default '0'      null comment '删除标志（0代表存在 1代表删除）',
    remark        varchar(500)                   null comment '备注'
)
    comment '题目表';

create index idx_creator_id
    on tb_problem (creator_id);

create index idx_difficulty
    on tb_problem (difficulty);

create index idx_problem_type
    on tb_problem (problem_type);

create index idx_status
    on tb_problem (status);


-- ----------------------------
-- 测试用例表
-- ----------------------------
CREATE TABLE tb_test_case (
    id                      BIGINT(20)      NOT NULL                   COMMENT '测试用例ID',
    problem_id              BIGINT(20)      NOT NULL                   COMMENT '题目ID',
    input_data              LONGTEXT                                   COMMENT '输入数据',
    output_data             LONGTEXT                                   COMMENT '预期输出数据',
    is_sample               CHAR(1)         DEFAULT '0'                COMMENT '是否为样例（0否 1是）',
    score                   INT             DEFAULT 10                 COMMENT '测试用例分值',
    sort_order              INT             DEFAULT 0                  COMMENT '排序顺序',
    create_dept             BIGINT(20)      DEFAULT NULL               COMMENT '创建部门',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '创建时间',
    update_by               BIGINT(20)      DEFAULT NULL               COMMENT '更新者',
    update_time             DATETIME                                   COMMENT '更新时间',
    del_flag                CHAR(1)         DEFAULT '0'                COMMENT '删除标志（0代表存在 1代表删除）',
    PRIMARY KEY (id),
    KEY idx_problem_id (problem_id)
) ENGINE=InnoDB COMMENT='测试用例表';

-- ----------------------------
-- 代码提交记录表
-- ----------------------------
CREATE TABLE tb_submission (
    id                      BIGINT(20)      NOT NULL                   COMMENT '提交ID',
    tenant_id               VARCHAR(20)     DEFAULT '000000'           COMMENT '租户编号',
    problem_id              BIGINT(20)      NOT NULL                   COMMENT '题目ID',
    user_id                 BIGINT(20)      NOT NULL                   COMMENT '用户ID',
    exam_id                 BIGINT(20)      DEFAULT NULL               COMMENT '考试ID（练习时为NULL）',
    source_code             LONGTEXT                                   COMMENT '源代码',
    language                VARCHAR(20)     DEFAULT ''                 COMMENT '编程语言（C/C++/Java/Python）',
    submit_status           CHAR(1)         DEFAULT '0'                COMMENT '提交状态（0等待判题 1判题中 2编译错误 3运行错误 4答案错误 5通过 6超时 7超内存）',
    error_message           TEXT                                       COMMENT '错误信息',
    execute_time            INT             DEFAULT 0                  COMMENT '执行时间（毫秒）',
    execute_memory          INT             DEFAULT 0                  COMMENT '执行内存（KB）',
    pass_case_count         INT             DEFAULT 0                  COMMENT '通过测试用例数',
    total_case_count        INT             DEFAULT 0                  COMMENT '总测试用例数',
    pass_rate               DECIMAL(5,2)    DEFAULT 0.00               COMMENT '通过率（百分比）',
    score                   DECIMAL(10,2)   DEFAULT 0.00               COMMENT '得分',
    ip_address              VARCHAR(128)    DEFAULT ''                 COMMENT '提交IP地址',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '提交时间',
    update_by               BIGINT(20)      DEFAULT NULL               COMMENT '更新者',
    update_time             DATETIME                                   COMMENT '更新时间',
    PRIMARY KEY (id),
    KEY idx_user_id (user_id),
    KEY idx_problem_id (problem_id),
    KEY idx_exam_id (exam_id),
    KEY idx_submit_status (submit_status),
    KEY idx_create_time (create_time)
) ENGINE=InnoDB COMMENT='代码提交记录表';


-- ----------------------------
-- 知识点标签表
-- ----------------------------
create table tb_knowledge_tag
(
    id            bigint                        not null comment '知识点ID'
        primary key,
    tenant_id     varchar(20)  default '000000' null comment '租户编号',
    tag_name      varchar(100)                  not null comment '知识点名称',
    tag_category  varchar(50)  default ''       null comment '知识点分类（如：数据结构、算法、语法等）',
    tag_color     varchar(20)  default ''       null comment '标签颜色（用于前端展示）',
    description   varchar(500) default ''       null comment '知识点描述',
    sort_order    int          default 0        null comment '排序顺序',
    problem_count int          default 0        null comment '关联题目数量',
    status        char         default '0'      null comment '状态（0正常 1停用）',
    create_dept   bigint                        null comment '创建部门',
    create_by     bigint                        null comment '创建者',
    create_time   datetime                      null comment '创建时间',
    update_by     bigint                        null comment '更新者',
    update_time   datetime                      null comment '更新时间',
    del_flag      char         default '0'      null comment '删除标志（0代表存在 1代表删除）',
    remark        varchar(500)                  null comment '备注',
    constraint uk_tag_name
        unique (tenant_id, tag_name)
)
    comment '知识点标签表';

create index idx_sort_order
    on tb_knowledge_tag (sort_order);

create index idx_tag_category
    on tb_knowledge_tag (tag_category);


-- ----------------------------
-- 题目知识点关联表
-- ----------------------------
create table tb_problem_knowledge
(
    id           bigint   not null comment '关联ID'
        primary key,
    problem_id   bigint   not null comment '题目ID',
    knowledge_id bigint   not null comment '知识点ID',
    create_by    bigint   null comment '创建者',
    create_time  datetime null comment '创建时间',
    constraint uk_problem_knowledge
        unique (problem_id, knowledge_id)
)
    comment '题目知识点关联表';

create index idx_knowledge_id
    on tb_problem_knowledge (knowledge_id);

create index idx_problem_id
    on tb_problem_knowledge (problem_id);

create definer = root@localhost trigger trg_problem_knowledge_delete
    after delete
    on tb_problem_knowledge
    for each row
BEGIN
    UPDATE tb_knowledge_tag
    SET problem_count = problem_count - 1
    WHERE id = OLD.knowledge_id AND problem_count > 0;
END;

create definer = root@localhost trigger trg_problem_knowledge_insert
    after insert
    on tb_problem_knowledge
    for each row
BEGIN
    UPDATE tb_knowledge_tag
    SET problem_count = problem_count + 1
    WHERE id = NEW.knowledge_id;
END;



-- ----------------------------
-- 考试表
-- ----------------------------
CREATE TABLE tb_exam (
    id                      BIGINT(20)      NOT NULL                   COMMENT '考试ID',
    tenant_id               VARCHAR(20)     DEFAULT '000000'           COMMENT '租户编号',
    title                   VARCHAR(200)    NOT NULL                   COMMENT '考试标题',
    description             TEXT                                       COMMENT '考试说明',
    exam_type               CHAR(1)         DEFAULT '1'                COMMENT '考试类型（1练习 2考试 3竞赛）',
    start_time              DATETIME                                   COMMENT '开始时间',
    end_time                DATETIME                                   COMMENT '结束时间',
    duration                INT             DEFAULT 120                COMMENT '考试时长（分钟）',
    total_score             DECIMAL(10,2)   DEFAULT 100.00             COMMENT '总分',
    pass_score              DECIMAL(10,2)   DEFAULT 60.00              COMMENT '及格分数',
    exam_status             CHAR(1)         DEFAULT '0'                COMMENT '考试状态（0未开始 1进行中 2已结束）',
    is_public               CHAR(1)         DEFAULT '0'                COMMENT '是否公开（0否 1是）',
    allow_view_answer       CHAR(1)         DEFAULT '1'                COMMENT '允许查看答案（0否 1是）',
    creator_id              BIGINT(20)      DEFAULT NULL               COMMENT '创建者ID（教师）',
    create_dept             BIGINT(20)      DEFAULT NULL               COMMENT '创建部门',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '创建时间',
    update_by               BIGINT(20)      DEFAULT NULL               COMMENT '更新者',
    update_time             DATETIME                                   COMMENT '更新时间',
    del_flag                CHAR(1)         DEFAULT '0'                COMMENT '删除标志（0代表存在 1代表删除）',
    remark                  VARCHAR(500)    DEFAULT NULL               COMMENT '备注',
    PRIMARY KEY (id),
    KEY idx_exam_type (exam_type),
    KEY idx_exam_status (exam_status),
    KEY idx_creator_id (creator_id),
    KEY idx_start_time (start_time)
) ENGINE=InnoDB COMMENT='考试表';

-- ----------------------------
-- 考试题目关联表
-- ----------------------------
CREATE TABLE tb_exam_problem (
    id                      BIGINT(20)      NOT NULL                   COMMENT 'ID',
    exam_id                 BIGINT(20)      NOT NULL                   COMMENT '考试ID',
    problem_id              BIGINT(20)      NOT NULL                   COMMENT '题目ID',
    score                   DECIMAL(10,2)   DEFAULT 100.00             COMMENT '题目分值',
    sort_order              INT             DEFAULT 0                  COMMENT '排序顺序',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '创建时间',
    PRIMARY KEY (id),
    KEY idx_exam_id (exam_id),
    KEY idx_problem_id (problem_id)
) ENGINE=InnoDB COMMENT='考试题目关联表';

-- ----------------------------
-- 考试学生关联表
-- ----------------------------
CREATE TABLE tb_exam_student (
    id                      BIGINT(20)      NOT NULL                   COMMENT 'ID',
    exam_id                 BIGINT(20)      NOT NULL                   COMMENT '考试ID',
    user_id                 BIGINT(20)      NOT NULL                   COMMENT '学生用户ID',
    total_score             DECIMAL(10,2)   DEFAULT 0.00               COMMENT '考试总分',
    ranking                 INT             DEFAULT 0                  COMMENT '排名',
    exam_status             CHAR(1)         DEFAULT '0'                COMMENT '考试状态（0未开始 1进行中 2已提交）',
    start_time              DATETIME                                   COMMENT '开始答题时间',
    submit_time             DATETIME                                   COMMENT '提交时间',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '创建时间',
    update_by               BIGINT(20)      DEFAULT NULL               COMMENT '更新者',
    update_time             DATETIME                                   COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_exam_user (exam_id, user_id),
    KEY idx_exam_id (exam_id),
    KEY idx_user_id (user_id)
) ENGINE=InnoDB COMMENT='考试学生关联表';

-- ----------------------------
-- 论坛帖子表
-- ----------------------------
CREATE TABLE tb_forum_post (
    id                      BIGINT(20)      NOT NULL                   COMMENT '帖子ID',
    tenant_id               VARCHAR(20)     DEFAULT '000000'           COMMENT '租户编号',
    title                   VARCHAR(200)    NOT NULL                   COMMENT '帖子标题',
    content                 LONGTEXT                                   COMMENT '帖子内容',
    user_id                 BIGINT(20)      NOT NULL                   COMMENT '发帖人用户ID',
    problem_id              BIGINT(20)      DEFAULT NULL               COMMENT '关联题目ID（可为空）',
    tags                    VARCHAR(500)    DEFAULT ''                 COMMENT '标签（JSON数组）',
    view_count              INT             DEFAULT 0                  COMMENT '浏览次数',
    like_count              INT             DEFAULT 0                  COMMENT '点赞数',
    reply_count             INT             DEFAULT 0                  COMMENT '回复数',
    is_top                  CHAR(1)         DEFAULT '0'                COMMENT '是否置顶（0否 1是）',
    is_essence              CHAR(1)         DEFAULT '0'                COMMENT '是否精华（0否 1是）',
    status                  CHAR(1)         DEFAULT '0'                COMMENT '帖子状态（0正常 1已锁定 2已隐藏）',
    create_dept             BIGINT(20)      DEFAULT NULL               COMMENT '创建部门',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '创建时间',
    update_by               BIGINT(20)      DEFAULT NULL               COMMENT '更新者',
    update_time             DATETIME                                   COMMENT '更新时间',
    del_flag                CHAR(1)         DEFAULT '0'                COMMENT '删除标志（0代表存在 1代表删除）',
    PRIMARY KEY (id),
    KEY idx_user_id (user_id),
    KEY idx_problem_id (problem_id),
    KEY idx_is_top (is_top),
    KEY idx_create_time (create_time)
) ENGINE=InnoDB COMMENT='论坛帖子表';

-- ----------------------------
-- 论坛评论表
-- ----------------------------
CREATE TABLE tb_forum_comment (
    id                      BIGINT(20)      NOT NULL                   COMMENT '评论ID',
    tenant_id               VARCHAR(20)     DEFAULT '000000'           COMMENT '租户编号',
    post_id                 BIGINT(20)      NOT NULL                   COMMENT '帖子ID',
    parent_id               BIGINT(20)      DEFAULT 0                  COMMENT '父评论ID（0表示一级评论）',
    user_id                 BIGINT(20)      NOT NULL                   COMMENT '评论人用户ID',
    content                 TEXT                                       COMMENT '评论内容',
    like_count              INT             DEFAULT 0                  COMMENT '点赞数',
    reply_to_user_id        BIGINT(20)      DEFAULT NULL               COMMENT '回复目标用户ID',
    create_dept             BIGINT(20)      DEFAULT NULL               COMMENT '创建部门',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '创建时间',
    update_by               BIGINT(20)      DEFAULT NULL               COMMENT '更新者',
    update_time             DATETIME                                   COMMENT '更新时间',
    del_flag                CHAR(1)         DEFAULT '0'                COMMENT '删除标志（0代表存在 1代表删除）',
    PRIMARY KEY (id),
    KEY idx_post_id (post_id),
    KEY idx_user_id (user_id),
    KEY idx_parent_id (parent_id),
    KEY idx_create_time (create_time)
) ENGINE=InnoDB COMMENT='论坛评论表';

-- ----------------------------
-- 论坛点赞记录表
-- ----------------------------
CREATE TABLE tb_forum_like (
    id                      BIGINT(20)      NOT NULL                   COMMENT '点赞ID',
    tenant_id               VARCHAR(20)     DEFAULT '000000'           COMMENT '租户编号',
    target_type             CHAR(1)         NOT NULL                   COMMENT '目标类型（1帖子 2评论）',
    target_id               BIGINT(20)      NOT NULL                   COMMENT '目标ID',
    user_id                 BIGINT(20)      NOT NULL                   COMMENT '点赞用户ID',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '创建时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_target_user (target_type, target_id, user_id),
    KEY idx_user_id (user_id)
) ENGINE=InnoDB COMMENT='论坛点赞记录表';

-- ----------------------------
-- 帖子知识点关联表
-- ----------------------------
create table tb_forum_knowledge
(
    id           bigint auto_increment
        primary key,
    problem_id   bigint not null comment '题目ID',
    knowledge_id bigint not null comment '知识点ID'
)
    comment '帖子知识点关联表';



-- ----------------------------
-- 志愿活动表
-- ----------------------------
CREATE TABLE tb_volunteer_activity (
    id                      BIGINT(20)      NOT NULL                   COMMENT '活动ID',
    tenant_id               VARCHAR(20)     DEFAULT '000000'           COMMENT '租户编号',
    title                   VARCHAR(200)    NOT NULL                   COMMENT '活动名称',
    description             TEXT                                       COMMENT '活动描述',
    location                VARCHAR(200)    DEFAULT ''                 COMMENT '活动地点',
    activity_time           DATETIME                                   COMMENT '活动时间',
    duration                DECIMAL(10,2)   DEFAULT 0.00               COMMENT '活动时长（小时）',
    max_participants        INT             DEFAULT 0                  COMMENT '最大参与人数',
    current_participants    INT             DEFAULT 0                  COMMENT '当前报名人数',
    activity_status         CHAR(1)         DEFAULT '0'                COMMENT '活动状态（0报名中 1进行中 2已结束 3已取消）',
    contact_person          VARCHAR(50)     DEFAULT ''                 COMMENT '联系人',
    contact_phone           VARCHAR(20)     DEFAULT ''                 COMMENT '联系电话',
    create_dept             BIGINT(20)      DEFAULT NULL               COMMENT '创建部门',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '创建时间',
    update_by               BIGINT(20)      DEFAULT NULL               COMMENT '更新者',
    update_time             DATETIME                                   COMMENT '更新时间',
    del_flag                CHAR(1)         DEFAULT '0'                COMMENT '删除标志（0代表存在 1代表删除）',
    remark                  VARCHAR(500)    DEFAULT NULL               COMMENT '备注',
    PRIMARY KEY (id),
    KEY idx_activity_status (activity_status),
    KEY idx_activity_time (activity_time)
) ENGINE=InnoDB COMMENT='志愿活动表';

-- ----------------------------
-- 志愿活动报名表
-- ----------------------------
CREATE TABLE tb_volunteer_registration (
    id                      BIGINT(20)      NOT NULL                   COMMENT '报名ID',
    tenant_id               VARCHAR(20)     DEFAULT '000000'           COMMENT '租户编号',
    activity_id             BIGINT(20)      NOT NULL                   COMMENT '活动ID',
    user_id                 BIGINT(20)      NOT NULL                   COMMENT '学生用户ID',
    apply_type              CHAR(1)         DEFAULT '1'                COMMENT '申请类型（1报名 2取消报名）',
    apply_reason            VARCHAR(500)    DEFAULT ''                 COMMENT '申请原因（取消时必填）',
    registration_status     CHAR(1)         DEFAULT '0'                COMMENT '审核状态（0待审核 1已通过 2已拒绝）',
    audit_user_id           BIGINT(20)      DEFAULT NULL               COMMENT '审核人ID',
    audit_reason            VARCHAR(500)    DEFAULT NULL               COMMENT '审核意见',
    audit_time              DATETIME                                   COMMENT '审核时间',
    actual_duration         DECIMAL(10,2)   DEFAULT 0.00               COMMENT '实际参与时长（小时）',
    is_participated         CHAR(1)         DEFAULT '0'                COMMENT '是否实际参与（0否 1是）',
    create_dept             BIGINT(20)      DEFAULT NULL               COMMENT '创建部门',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '创建时间',
    update_by               BIGINT(20)      DEFAULT NULL               COMMENT '更新者',
    update_time             DATETIME                                   COMMENT '更新时间',
    del_flag                CHAR(1)         DEFAULT '0'                COMMENT '删除标志（0代表存在 1代表删除）',
    PRIMARY KEY (id),
    KEY idx_activity_id (activity_id),
    KEY idx_user_id (user_id),
    KEY idx_registration_status (registration_status)
) ENGINE=InnoDB COMMENT='志愿活动报名表';

-- ----------------------------
-- 综测材料表
-- ----------------------------
CREATE TABLE tb_assessment_material (
    id                      BIGINT(20)      NOT NULL                   COMMENT '材料ID',
    tenant_id               VARCHAR(20)     DEFAULT '000000'           COMMENT '租户编号',
    user_id                 BIGINT(20)      NOT NULL                   COMMENT '学生用户ID',
    material_type           CHAR(1)         DEFAULT '1'                COMMENT '材料类型（1德育 2智育 3体育 4其他）',
    title                   VARCHAR(200)    DEFAULT ''                 COMMENT '奖项/材料名称',
    description             TEXT                                       COMMENT '材料说明',
    file_urls               VARCHAR(1000)   DEFAULT ''                 COMMENT '证明材料文件URL（JSON数组）',
    self_score              DECIMAL(10,2)   DEFAULT 0.00               COMMENT '学生自评加分',
    teacher_score           DECIMAL(10,2)   DEFAULT 0.00               COMMENT '教师评定分数',
    final_score             DECIMAL(10,2)   DEFAULT 0.00               COMMENT '管理员终审分数',
    material_status         CHAR(1)         DEFAULT '0'                COMMENT '材料状态（0学生已提交 1教师初审通过 2教师初审拒绝 3管理员终审通过 4管理员终审拒绝）',
    teacher_remark          VARCHAR(500)    DEFAULT NULL               COMMENT '教师审核意见',
    teacher_audit_user_id   BIGINT(20)      DEFAULT NULL               COMMENT '教师审核人ID',
    teacher_audit_time      DATETIME                                   COMMENT '教师审核时间',
    admin_remark            VARCHAR(500)    DEFAULT NULL               COMMENT '管理员审核意见',
    admin_audit_user_id     BIGINT(20)      DEFAULT NULL               COMMENT '管理员审核人ID',
    admin_audit_time        DATETIME                                   COMMENT '管理员审核时间',
    create_dept             BIGINT(20)      DEFAULT NULL               COMMENT '创建部门',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '创建时间',
    update_by               BIGINT(20)      DEFAULT NULL               COMMENT '更新者',
    update_time             DATETIME                                   COMMENT '更新时间',
    del_flag                CHAR(1)         DEFAULT '0'                COMMENT '删除标志（0代表存在 1代表删除）',
    remark                  VARCHAR(500)    DEFAULT NULL               COMMENT '备注',
    PRIMARY KEY (id),
    KEY idx_user_id (user_id),
    KEY idx_material_type (material_type),
    KEY idx_material_status (material_status)
) ENGINE=InnoDB COMMENT='综测材料表';

-- ----------------------------
-- 课程成绩表（智育基础分来源）
-- ----------------------------
CREATE TABLE tb_assessment_course (
    id                      BIGINT(20)      NOT NULL                   COMMENT '成绩ID',
    tenant_id               VARCHAR(20)     DEFAULT '000000'           COMMENT '租户编号',
    user_id                 BIGINT(20)      NOT NULL                   COMMENT '学生用户ID',
    course_name             VARCHAR(100)    DEFAULT ''                 COMMENT '课程名称',
    course_code             VARCHAR(50)     DEFAULT ''                 COMMENT '课程代码',
    credits                 DECIMAL(10,2)   DEFAULT 0.00               COMMENT '课程学分',
    score                   DECIMAL(10,2)   DEFAULT 0.00               COMMENT '课程成绩',
    semester                VARCHAR(50)     DEFAULT ''                 COMMENT '学期（如2024-2025-1）',
    academic_year           VARCHAR(20)     DEFAULT ''                 COMMENT '学年（如2024-2025）',
    course_type             VARCHAR(50)     DEFAULT ''                 COMMENT '课程类型（必修/选修）',
    create_dept             BIGINT(20)      DEFAULT NULL               COMMENT '创建部门',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '创建时间',
    update_by               BIGINT(20)      DEFAULT NULL               COMMENT '更新者',
    update_time             DATETIME                                   COMMENT '更新时间',
    del_flag                CHAR(1)         DEFAULT '0'                COMMENT '删除标志（0代表存在 1代表删除）',
    PRIMARY KEY (id),
    KEY idx_user_id (user_id),
    KEY idx_semester (semester)
) ENGINE=InnoDB COMMENT='课程成绩表';

-- ----------------------------
-- 知识竞赛表
-- ----------------------------
CREATE TABLE tb_knowledge_contest (
    id                      BIGINT(20)      NOT NULL                   COMMENT '竞赛ID',
    tenant_id               VARCHAR(20)     DEFAULT '000000'           COMMENT '租户编号',
    title                   VARCHAR(200)    NOT NULL                   COMMENT '竞赛名称',
    description             TEXT                                       COMMENT '竞赛描述',
    organizer               VARCHAR(200)    DEFAULT ''                 COMMENT '主办方',
    contest_time            DATETIME                                   COMMENT '竞赛时间',
    registration_deadline   DATETIME                                   COMMENT '报名截止时间',
    external_link           VARCHAR(500)    DEFAULT ''                 COMMENT '外部报名链接',
    contest_level           VARCHAR(50)     DEFAULT ''                 COMMENT '竞赛级别（校级/省级/国家级/国际级）',
    contest_category        VARCHAR(100)    DEFAULT ''                 COMMENT '竞赛类别',
    contest_status          CHAR(1)         DEFAULT '0'                COMMENT '竞赛状态（0待审核 1已发布 2已拒绝 3已结束）',
    submitter_id            BIGINT(20)      DEFAULT NULL               COMMENT '提交人ID（教师）',
    audit_user_id           BIGINT(20)      DEFAULT NULL               COMMENT '审核人ID（管理员）',
    audit_reason            VARCHAR(500)    DEFAULT NULL               COMMENT '审核意见',
    audit_time              DATETIME                                   COMMENT '审核时间',
    registration_count      INT             DEFAULT 0                  COMMENT '报名人数统计',
    create_dept             BIGINT(20)      DEFAULT NULL               COMMENT '创建部门',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '创建时间',
    update_by               BIGINT(20)      DEFAULT NULL               COMMENT '更新者',
    update_time             DATETIME                                   COMMENT '更新时间',
    del_flag                CHAR(1)         DEFAULT '0'                COMMENT '删除标志（0代表存在 1代表删除）',
    remark                  VARCHAR(500)    DEFAULT NULL               COMMENT '备注',
    PRIMARY KEY (id),
    KEY idx_contest_status (contest_status),
    KEY idx_submitter_id (submitter_id),
    KEY idx_contest_time (contest_time)
) ENGINE=InnoDB COMMENT='知识竞赛表';

-- ----------------------------
-- 知识竞赛报名记录表
-- ----------------------------
CREATE TABLE tb_contest_registration (
    id                      BIGINT(20)      NOT NULL                   COMMENT '报名记录ID',
    tenant_id               VARCHAR(20)     DEFAULT '000000'           COMMENT '租户编号',
    contest_id              BIGINT(20)      NOT NULL                   COMMENT '竞赛ID',
    user_id                 BIGINT(20)      NOT NULL                   COMMENT '学生用户ID',
    is_registered           CHAR(1)         DEFAULT '1'                COMMENT '已报名标记（1是）',
    registration_remark     VARCHAR(500)    DEFAULT ''                 COMMENT '报名备注',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '报名时间',
    update_by               BIGINT(20)      DEFAULT NULL               COMMENT '更新者',
    update_time             DATETIME                                   COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_contest_user (contest_id, user_id),
    KEY idx_contest_id (contest_id),
    KEY idx_user_id (user_id)
) ENGINE=InnoDB COMMENT='知识竞赛报名记录表';

-- ----------------------------
-- 学习统计表（用于记录用户学习数据）
-- ----------------------------
CREATE TABLE tb_learning_statistics (
    id                      BIGINT(20)      NOT NULL                   COMMENT '统计ID',
    tenant_id               VARCHAR(20)     DEFAULT '000000'           COMMENT '租户编号',
    user_id                 BIGINT(20)      NOT NULL                   COMMENT '用户ID',
    total_submit_count      INT             DEFAULT 0                  COMMENT '总提交次数',
    total_accept_count      INT             DEFAULT 0                  COMMENT '总通过次数',
    solved_problem_count    INT             DEFAULT 0                  COMMENT '解决题目数',
    total_exam_count        INT             DEFAULT 0                  COMMENT '参加考试次数',
    avg_exam_score          DECIMAL(10,2)   DEFAULT 0.00               COMMENT '平均考试分数',
    knowledge_point_map     TEXT                                       COMMENT '知识点掌握情况（JSON）',
    last_activity_time      DATETIME                                   COMMENT '最后活跃时间',
    create_time             DATETIME                                   COMMENT '创建时间',
    update_time             DATETIME                                   COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_user_id (user_id)
) ENGINE=InnoDB COMMENT='学习统计表';

-- ----------------------------
-- 题目收藏表
-- ----------------------------
CREATE TABLE tb_problem_favorite (
    id                      BIGINT(20)      NOT NULL                   COMMENT '收藏ID',
    tenant_id               VARCHAR(20)     DEFAULT '000000'           COMMENT '租户编号',
    problem_id              BIGINT(20)      NOT NULL                   COMMENT '题目ID',
    user_id                 BIGINT(20)      NOT NULL                   COMMENT '用户ID',
    create_by               BIGINT(20)      DEFAULT NULL               COMMENT '创建者',
    create_time             DATETIME                                   COMMENT '创建时间',
    PRIMARY KEY (id),
    UNIQUE KEY uk_problem_user (problem_id, user_id),
    KEY idx_user_id (user_id),
    KEY idx_problem_id (problem_id)
) ENGINE=InnoDB COMMENT='题目收藏表';

-- ----------------------------
-- 初始化-主页公告数据（使用现有sys_notice表）
-- ----------------------------
INSERT INTO sys_notice VALUES('10001', '000000', '欢迎使用程序设计实践与综合管理系统', '1', '系统已正式上线，请各位老师和同学们积极使用！', '0', 103, 1, sysdate(), null, null, '系统管理员');
INSERT INTO sys_notice VALUES('10002', '000000', '关于志愿活动报名的通知', '2', '请同学们关注志愿活动模块，及时报名参加志愿活动。', '0', 103, 1, sysdate(), null, null, '系统管理员');

-- ----------------------------
-- 初始化-字典类型
-- ----------------------------
INSERT INTO sys_dict_type VALUES(100, '000000', '题目难度', 'oj_problem_difficulty', 103, 1, sysdate(), null, null, '题目难度等级');
INSERT INTO sys_dict_type VALUES(101, '000000', '编程语言', 'oj_language', 103, 1, sysdate(), null, null, '支持的编程语言');
INSERT INTO sys_dict_type VALUES(102, '000000', '提交状态', 'oj_submit_status', 103, 1, sysdate(), null, null, '代码提交状态');
INSERT INTO sys_dict_type VALUES(103, '000000', '考试类型', 'oj_exam_type', 103, 1, sysdate(), null, null, '考试类型');
INSERT INTO sys_dict_type VALUES(104, '000000', '材料类型', 'assessment_material_type', 103, 1, sysdate(), null, null, '综测材料类型');
INSERT INTO sys_dict_type VALUES(105, '000000', '竞赛级别', 'contest_level', 103, 1, sysdate(), null, null, '知识竞赛级别');

-- ----------------------------
-- 初始化-字典数据
-- ----------------------------
-- 题目难度
INSERT INTO sys_dict_data VALUES(10001, '000000', 1, '简单', '1', 'oj_problem_difficulty', '', 'success', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10002, '000000', 2, '中等', '2', 'oj_problem_difficulty', '', 'warning', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10003, '000000', 3, '困难', '3', 'oj_problem_difficulty', '', 'danger', 'N', 103, 1, sysdate(), null, null, '');

-- 编程语言
INSERT INTO sys_dict_data VALUES(10011, '000000', 1, 'C', 'C', 'oj_language', '', 'default', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10012, '000000', 2, 'C++', 'C++', 'oj_language', '', 'default', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10013, '000000', 3, 'Java', 'Java', 'oj_language', '', 'default', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10014, '000000', 4, 'Python', 'Python', 'oj_language', '', 'default', 'N', 103, 1, sysdate(), null, null, '');

-- 提交状态
INSERT INTO sys_dict_data VALUES(10021, '000000', 0, '等待判题', '0', 'oj_submit_status', '', 'info', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10022, '000000', 1, '判题中', '1', 'oj_submit_status', '', 'primary', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10023, '000000', 2, '编译错误', '2', 'oj_submit_status', '', 'warning', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10024, '000000', 3, '运行错误', '3', 'oj_submit_status', '', 'danger', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10025, '000000', 4, '答案错误', '4', 'oj_submit_status', '', 'danger', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10026, '000000', 5, '通过', '5', 'oj_submit_status', '', 'success', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10027, '000000', 6, '超时', '6', 'oj_submit_status', '', 'danger', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10028, '000000', 7, '超内存', '7', 'oj_submit_status', '', 'danger', 'N', 103, 1, sysdate(), null, null, '');

-- 考试类型
INSERT INTO sys_dict_data VALUES(10031, '000000', 1, '练习', '1', 'oj_exam_type', '', 'primary', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10032, '000000', 2, '考试', '2', 'oj_exam_type', '', 'warning', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10033, '000000', 3, '竞赛', '3', 'oj_exam_type', '', 'danger', 'N', 103, 1, sysdate(), null, null, '');

-- 材料类型
INSERT INTO sys_dict_data VALUES(10041, '000000', 1, '德育', '1', 'assessment_material_type', '', 'primary', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10042, '000000', 2, '智育', '2', 'assessment_material_type', '', 'success', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10043, '000000', 3, '体育', '3', 'assessment_material_type', '', 'warning', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10044, '000000', 4, '其他', '4', 'assessment_material_type', '', 'info', 'N', 103, 1, sysdate(), null, null, '');

-- 竞赛级别
INSERT INTO sys_dict_data VALUES(10051, '000000', 1, '校级', '1', 'contest_level', '', 'primary', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10052, '000000', 2, '省级', '2', 'contest_level', '', 'success', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10053, '000000', 3, '国家级', '3', 'contest_level', '', 'warning', 'N', 103, 1, sysdate(), null, null, '');
INSERT INTO sys_dict_data VALUES(10054, '000000', 4, '国际级', '4', 'contest_level', '', 'danger', 'N', 103, 1, sysdate(), null, null, '');