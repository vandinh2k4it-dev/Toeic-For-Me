// Đề nghe 1 — nội dung do mình soạn (không lấy từ đề thi có bản quyền).
// audio: danh sách đoạn {v: giọng, t: lời, gap: giây im lặng sau đoạn}
const N = 'aria'; // người dẫn

const p1 = (n, scene, stem, texts, a, why, voice) => ({
  id: `p1-${n}`, scene,
  gist: texts[a],
  audio: [{ v: N, t: `Number ${n}.`, gap: 0.8 }, ...texts.map((t) => ({ v: voice, t, gap: 1.6 }))],
  qs: [{ stem, opts: texts, a, why }],
});

const p2 = (n, q, opts, a, why, vq, vr) => ({
  id: `p2-${n}`,
  gist: q,
  audio: [{ v: N, t: `Number ${n}.`, gap: 0.7 }, { v: vq, t: q, gap: 1.0 }, ...opts.map((t) => ({ v: vr, t, gap: 1.3 }))],
  qs: [{ stem: q, opts, a, why }],
});

export default {
  id: 'set1',
  title: 'Đề nghe 1 (mini)',
  desc: '39 câu: 6 câu Part 1, 12 câu Part 2, 12 câu Part 3, 9 câu Part 4. Audio giọng Mỹ, Anh, Úc, Canada.',
  parts: [
    {
      part: 'part1', title: 'Part 1 · Mô tả ảnh',
      groups: [
        p1(1, 'typing', 'Nhìn hình rồi chọn câu mô tả đúng nhất.', ['She is drinking from a cup.', 'She is answering the phone.', 'She is typing on a laptop.', 'She is closing a window.'], 2, 'Cô ấy đang gõ trên laptop. Cốc chỉ đặt trên bàn nên “drinking” sai.', 'jenny'),
        p1(2, 'cart', 'Nhìn hình rồi chọn câu mô tả đúng nhất.', ['A man is loading a truck.', 'A man is pushing a cart.', 'A man is climbing a ladder.', 'A man is sweeping the floor.'], 1, 'Người đàn ông đang đẩy xe chở thùng (push a cart).', 'guy'),
        p1(3, 'handshake', 'Nhìn hình rồi chọn câu mô tả đúng nhất.', ['They are signing a contract.', 'They are carrying a table.', 'They are waiting for a bus.', 'They are shaking hands.'], 3, 'Hai người đang bắt tay (shake hands). Không có hợp đồng, bàn hay xe buýt trong hình.', 'sonia'),
        p1(4, 'watering', 'Nhìn hình rồi chọn câu mô tả đúng nhất.', ['A woman is watering some plants.', 'A woman is painting a wall.', 'A woman is picking up a package.', 'A woman is setting a table.'], 0, 'Cô ấy đang tưới cây: watering + plants.', 'natasha'),
        p1(5, 'meetingroom', 'Nhìn hình rồi chọn câu mô tả đúng nhất. Trong hình không có người.', ['People are leaving the room.', 'A presentation is being given.', 'Chairs are arranged around a table.', 'A door is being repaired.'], 2, 'Chỉ có ghế quanh bàn. Câu A, B, D nói về hành động của người, hình không có người.', 'ryan'),
        p1(6, 'bicycles', 'Nhìn hình rồi chọn câu mô tả đúng nhất. Trong hình không có người.', ['Some trees are being cut down.', 'Some bicycles are lined up by a fence.', 'A bridge is being built.', 'Some cars are parked in a garage.'], 1, 'Xe đạp xếp thành hàng cạnh hàng rào. Lined up = xếp thẳng hàng.', 'clara'),
      ],
    },
    {
      part: 'part2', title: 'Part 2 · Hỏi và đáp',
      groups: [
        p2(7, 'When is the budget report due?', ['In the third-floor conference room.', 'By the end of the day Friday.', 'About twenty pages.'], 1, 'When hỏi thời điểm. By the end of the day Friday = hạn chót cuối ngày thứ Sáu.', 'jenny', 'guy'),
        p2(8, 'Where did you put the visitor badges?', ['They’re in the top drawer.', 'Yes, around nine o’clock.', 'A temporary pass.'], 0, 'Where hỏi nơi chốn. In the top drawer = trong ngăn kéo trên cùng.', 'ryan', 'sonia'),
        p2(9, 'Who’s organizing the client dinner?', ['At an Italian restaurant.', 'Next Thursday evening.', 'Sandra from the sales team.'], 2, 'Who hỏi người. Sandra from the sales team là tên người.', 'william', 'natasha'),
        p2(10, 'Why was the shipment delayed?', ['Because of the snowstorm.', 'To the warehouse downtown.', 'About two hundred boxes.'], 0, 'Why hỏi lý do. Because of the snowstorm = vì bão tuyết.', 'clara', 'liam'),
        p2(11, 'How do I reserve a meeting room?', ['For about an hour.', 'Just use the online calendar.', 'The one with the projector.'], 1, 'How do I … hỏi cách làm. Dùng lịch trực tuyến là cách đặt phòng.', 'davis', 'aria'),
        p2(12, 'Which printer should I use for the color copies?', ['The one next to the kitchen.', 'Two copies, please.', 'I printed them yesterday.'], 0, 'Which printer hỏi chọn cái nào. The one next to the kitchen = cái cạnh bếp.', 'sonia', 'ryan'),
        p2(13, 'Would you like me to send the invoice by e-mail or by mail?', ['It’s for the catering service.', 'E-mail is fine.', 'She mailed it on Monday.'], 1, 'Câu hỏi lựa chọn “A or B”. E-mail is fine chọn phương án thứ nhất.', 'natasha', 'william'),
        p2(14, 'Why don’t we move the meeting to Wednesday?', ['The meeting room is on the left.', 'He moved to the Boston office.', 'Wednesday works better for me.'], 2, 'Why don’t we … là lời đề nghị. Works better for me = tôi thấy hợp hơn, tức đồng ý.', 'liam', 'clara'),
        p2(15, 'You’ve already reviewed the contract, haven’t you?', ['A new law firm downtown.', 'Not yet. I’m starting it after lunch.', 'Please sign at the bottom.'], 1, 'Câu hỏi đuôi xác nhận. Not yet = chưa, kèm dự định làm sau bữa trưa.', 'guy', 'jenny'),
        p2(16, 'Our new software license expires next month.', ['I’ll ask IT to renew it.', 'Yes, I read the newspaper.', 'At the end of the hallway.'], 0, 'Câu trần thuật nêu vấn đề. Đáp hợp lý là hành động xử lý: nhờ IT gia hạn.', 'ryan', 'aria'),
        p2(17, 'Could you help me carry these boxes to the storage room?', ['The store closes at nine.', 'About thirty dollars.', 'Sorry, I have a conference call in five minutes.'], 2, 'Lời nhờ giúp. Từ chối lịch sự kèm lý do: có cuộc gọi hội nghị sau 5 phút.', 'sonia', 'davis'),
        p2(18, 'What time does the training session begin?', ['Our new trainer.', 'It was really useful.', 'Let me check the schedule.'], 2, 'What time hỏi giờ. “Let me check the schedule” là đáp gián tiếp, chưa biết giờ nhưng sẽ tra lịch.', 'william', 'natasha'),
      ],
    },
    {
      part: 'part3', title: 'Part 3 · Hội thoại',
      groups: [
        {
          id: 'p3-1', gist: 'Hai đồng nghiệp bàn lại giờ bữa trưa với khách vì nhà cung cấp đồ ăn chỉ giao lúc 12 giờ.',
          audio: [
            { v: N, t: 'Questions 19 through 21 refer to the following conversation.', gap: 1.0 },
            { v: 'guy', t: 'Hi Rachel, this is Tom from the events team. I’m calling about Friday’s client luncheon.', gap: 0.5 },
            { v: 'jenny', t: 'Oh, hi Tom. Is everything set?', gap: 0.5 },
            { v: 'guy', t: 'Almost. The caterer says they can only deliver the sandwiches at noon, but we told the clients lunch would start at eleven thirty.', gap: 0.5 },
            { v: 'jenny', t: 'Hmm. That’s a problem. Could we move the opening presentation to eleven fifteen? Then people could eat right after it.', gap: 0.5 },
            { v: 'guy', t: 'Good idea. I’ll update the agenda and send a revised invitation to everyone this afternoon.', gap: 0.5 },
            { v: 'jenny', t: 'Thanks. And please remind the caterer to include a vegetarian option.', gap: 0.5 },
          ],
          script: [['M', 'Hi Rachel, this is Tom from the events team. I’m calling about Friday’s client luncheon.'], ['W', 'Oh, hi Tom. Is everything set?'], ['M', 'Almost. The caterer says they can only deliver the sandwiches at noon, but we told the clients lunch would start at eleven thirty.'], ['W', 'Hmm. That’s a problem. Could we move the opening presentation to eleven fifteen? Then people could eat right after it.'], ['M', 'Good idea. I’ll update the agenda and send a revised invitation to everyone this afternoon.'], ['W', 'Thanks. And please remind the caterer to include a vegetarian option.']],
          qs: [
            { stem: 'Why is the man calling?', opts: ['To confirm a flight', 'To discuss a lunch event', 'To cancel a presentation', 'To request a refund'], a: 1, why: 'Anh gọi về “Friday’s client luncheon” (bữa trưa với khách thứ Sáu).' },
            { stem: 'What problem does the man mention?', opts: ['A room is unavailable.', 'Some clients are late.', 'A delivery time is later than planned.', 'A menu has too few choices.'], a: 2, why: 'Caterer chỉ giao lúc 12 giờ, trong khi bữa trưa dự kiến 11:30. Nghe “but” là dấu hiệu vấn đề.' },
            { stem: 'What will the man do this afternoon?', opts: ['Send a new invitation', 'Contact a caterer', 'Print some menus', 'Reserve a room'], a: 0, why: 'Anh nói sẽ cập nhật chương trình và gửi thư mời sửa đổi. Việc nhắc caterer là yêu cầu dành cho anh nhưng không có mốc “chiều nay”.' },
          ],
        },
        {
          id: 'p3-2', gist: 'Nhân viên nhân sự đón nhân viên kế toán mới, chụp ảnh làm thẻ và gọi IT về laptop.',
          audio: [
            { v: N, t: 'Questions 22 through 24 refer to the following conversation.', gap: 1.0 },
            { v: 'sonia', t: 'Good morning. You must be Daniel, the new accountant. I’m Priya from Human Resources.', gap: 0.5 },
            { v: 'ryan', t: 'Yes, that’s right. I’m a little early. My train was faster than I expected.', gap: 0.5 },
            { v: 'sonia', t: 'No problem. Before the orientation starts at nine thirty, I need to take your photo for your security badge.', gap: 0.5 },
            { v: 'ryan', t: 'Sure. Oh, and I haven’t received my laptop yet. Someone from I.T. said it would be ready on Monday.', gap: 0.5 },
            { v: 'sonia', t: 'Let me call them right now. In the meantime, you can use the computer in the training room.', gap: 0.5 },
            { v: 'ryan', t: 'That would be great, thanks.', gap: 0.5 },
          ],
          script: [['W', 'Good morning. You must be Daniel, the new accountant. I’m Priya from Human Resources.'], ['M', 'Yes, that’s right. I’m a little early. My train was faster than I expected.'], ['W', 'No problem. Before the orientation starts at nine thirty, I need to take your photo for your security badge.'], ['M', 'Sure. Oh, and I haven’t received my laptop yet. Someone from IT said it would be ready on Monday.'], ['W', 'Let me call them right now. In the meantime, you can use the computer in the training room.'], ['M', 'That would be great, thanks.']],
          qs: [
            { stem: 'Who most likely is the woman?', opts: ['A security guard', 'An I.T. technician', 'A Human Resources employee', 'An accountant'], a: 2, why: 'Cô tự giới thiệu “Priya from Human Resources”. Daniel mới là kế toán.' },
            { stem: 'What does the woman need to do before orientation?', opts: ['Take a photograph', 'Print a contract', 'Show a train ticket', 'Collect a laptop'], a: 0, why: '“I need to take your photo for your security badge” trước giờ orientation.' },
            { stem: 'What will the woman do next?', opts: ['Show the man his desk', 'Start the orientation', 'Order a new badge', 'Contact the I.T. department'], a: 3, why: '“Let me call them right now” — them là bộ phận IT. Hành động ngay sau đó là gọi IT.' },
          ].map((q, i) => (i === 2 ? { ...q, opts: ['Show the man his desk', 'Start the orientation', 'Order a new badge', 'Contact the I.T. department'], a: 3 } : q)),
        },
        {
          id: 'p3-3', gist: 'Khách đăng ký hội nghị Marketing, được hỏi về giá ưu đãi và mẫu đăng ký theo nhóm.',
          audio: [
            { v: N, t: 'Questions 25 through 27 refer to the following conversation.', gap: 1.0 },
            { v: 'william', t: 'Hello, I’d like to register for the Marketing Summit in October.', gap: 0.5 },
            { v: 'natasha', t: 'Certainly. The standard fee is three hundred dollars, but there’s a twenty percent discount if you register before the end of this month.', gap: 0.5 },
            { v: 'william', t: 'Great. My company is sending five people. Is there a group rate?', gap: 0.5 },
            { v: 'natasha', t: 'For groups of five or more, we take off another fifty dollars per person. But you’ll need to fill out the group form on our Web site.', gap: 0.5 },
            { v: 'william', t: 'Okay, I’ll do that tonight. Can I pay by company check?', gap: 0.5 },
            { v: 'natasha', t: 'Yes, but the check has to reach us within ten days.', gap: 0.5 },
          ],
          script: [['M', 'Hello, I’d like to register for the Marketing Summit in October.'], ['W', 'Certainly. The standard fee is three hundred dollars, but there’s a twenty percent discount if you register before the end of this month.'], ['M', 'Great. My company is sending five people. Is there a group rate?'], ['W', 'For groups of five or more, we take off another fifty dollars per person. But you’ll need to fill out the group form on our website.'], ['M', 'Okay, I’ll do that tonight. Can I pay by company check?'], ['W', 'Yes, but the check has to reach us within ten days.']],
          qs: [
            { stem: 'What event are the speakers discussing?', opts: ['A product launch', 'A job interview', 'A marketing conference', 'A company picnic'], a: 2, why: 'Marketing Summit là hội nghị về marketing (conference).' },
            { stem: 'Why does the woman mention the end of the month?', opts: ['A discount will expire.', 'A form is due.', 'A conference will begin.', 'A price will increase.'], a: 0, why: 'Giảm 20% nếu đăng ký trước cuối tháng, tức ưu đãi hết hạn sau mốc đó.' },
            { stem: 'What does the woman say the man should do online?', opts: ['Pay with a credit card', 'Complete a group form', 'Choose a hotel', 'Download a schedule'], a: 1, why: '“fill out the group form on our Web site” = điền mẫu đăng ký nhóm trên trang web.' },
          ],
        },
        {
          id: 'p3-4', gist: 'Quản lý và nhân viên đổi sang phòng có máy chiếu mới và không cần in tài liệu phát tay.',
          audio: [
            { v: N, t: 'Questions 28 through 30 refer to the following conversation.', gap: 1.0 },
            { v: 'clara', t: 'Liam, are you ready for the sales presentation tomorrow?', gap: 0.5 },
            { v: 'liam', t: 'Mostly. I’ve finished the slides, but I’m worried about the projector in Room 5. It flickered last week.', gap: 0.5 },
            { v: 'clara', t: 'Then let’s use Room 2 instead. It has a newer one. I’ll book it right now.', gap: 0.5 },
            { v: 'liam', t: 'Thanks. Should I also bring printed handouts?', gap: 0.5 },
            { v: 'clara', t: 'Don’t bother. I’ve already e-mailed the quarterly figures to everyone, and they can open the file on their tablets.', gap: 0.5 },
            { v: 'liam', t: 'Perfect. I’ll rehearse one more time this evening.', gap: 0.5 },
          ],
          script: [['W', 'Liam, are you ready for the sales presentation tomorrow?'], ['M', 'Mostly. I’ve finished the slides, but I’m worried about the projector in Room 5. It flickered last week.'], ['W', 'Then let’s use Room 2 instead. It has a newer one. I’ll book it right now.'], ['M', 'Thanks. Should I also bring printed handouts?'], ['W', 'Don’t bother. I’ve already e-mailed the quarterly figures to everyone, and they can open the file on their tablets.'], ['M', 'Perfect. I’ll rehearse one more time this evening.']],
          qs: [
            { stem: 'What is the man concerned about?', opts: ['A missing handout', 'A late arrival', 'A malfunctioning projector', 'A room reservation fee'], a: 2, why: 'Anh lo máy chiếu phòng 5 “flickered” (nhấp nháy) tuần trước.' },
            { stem: 'What does the woman say she will do?', opts: ['Reserve a different room', 'Buy a new projector', 'Print some figures', 'Reschedule a presentation'], a: 0, why: '“Let’s use Room 2 … I’ll book it right now” = đặt phòng khác.' },
            { stem: 'Why does the woman say, “Don’t bother”?', opts: ['She wants the man to rest.', 'The slides are incomplete.', 'The meeting was canceled.', 'Handouts are unnecessary.'], a: 3, why: 'Cô đã gửi số liệu qua e-mail nên không cần in tài liệu. “Don’t bother” = không cần mất công.' },
          ],
        },
      ],
    },
    {
      part: 'part4', title: 'Part 4 · Bài nói',
      groups: [
        {
          id: 'p4-1', gist: 'Thông báo bảo trì điện cuối tuần: thang máy và hầm xe đóng, đi cửa phụ, tắt máy trước thứ Sáu.',
          audio: [
            { v: N, t: 'Questions 31 through 33 refer to the following announcement.', gap: 1.0 },
            { v: 'davis', t: 'Attention, all Westfield Tower employees. This is a reminder that electrical maintenance will take place this Saturday from eight A.M. to four P.M. During this time, the elevators and the parking garage will be closed. Employees who need to enter the building should use the side door on Maple Street and take the stairs. Please remember to save your work and shut down your computers before leaving on Friday. If you have any questions, contact the facilities office at extension two zero four.', gap: 0.5 },
          ],
          script: [['', 'Attention, all Westfield Tower employees. This is a reminder that electrical maintenance will take place this Saturday from eight A.M. to four P.M. During this time, the elevators and the parking garage will be closed. Employees who need to enter the building should use the side door on Maple Street and take the stairs. Please remember to save your work and shut down your computers before leaving on Friday. If you have any questions, contact the facilities office at extension 204.']],
          qs: [
            { stem: 'What is the announcement mainly about?', opts: ['A fire drill', 'A new parking policy', 'A building maintenance schedule', 'A computer upgrade'], a: 2, why: 'Ý chính: bảo trì điện (electrical maintenance) vào thứ Bảy và các hạn chế đi kèm.' },
            { stem: 'What are employees told to do if they enter the building on Saturday?', opts: ['Use a different entrance', 'Park in the garage', 'Take the elevator', 'Show identification'], a: 0, why: 'Dùng cửa phụ ở đường Maple (side door); garage và thang máy đều đóng.' },
            { stem: 'What should employees do before leaving on Friday?', opts: ['Call the facilities office', 'Turn off their computers', 'Move their cars', 'Return their keys'], a: 1, why: '“save your work and shut down your computers” = lưu việc và tắt máy.' },
          ],
        },
        {
          id: 'p4-2', gist: 'Tin nhắn thoại của cửa hàng nội thất xin lỗi vì bàn bị xước, đề nghị sửa hoặc đổi bàn mới.',
          audio: [
            { v: N, t: 'Questions 34 through 36 refer to the following telephone message.', gap: 1.0 },
            { v: 'sonia', t: 'Hello, Mr. Okafor. This is Linda Chen from Brightway Furniture, returning your call. I understand the dining table you ordered arrived with a scratch on one leg. I’m very sorry about that. We can either send a repair technician to your home or deliver a replacement table. The replacement would take about two weeks, while a repair visit could happen as early as Wednesday. Please call me back at five five five, zero one four seven, and let me know which you prefer.', gap: 0.5 },
          ],
          script: [['', 'Hello, Mr. Okafor. This is Linda Chen from Brightway Furniture, returning your call. I understand the dining table you ordered arrived with a scratch on one leg. I’m very sorry about that. We can either send a repair technician to your home or deliver a replacement table. The replacement would take about two weeks, while a repair visit could happen as early as Wednesday. Please call me back at 555-0147 and let me know which you prefer.']],
          qs: [
            { stem: 'Why is the speaker calling?', opts: ['To advertise a sale', 'To follow up about a damaged product', 'To confirm a delivery date', 'To ask for payment'], a: 1, why: 'Bàn đến nơi bị xước chân; người gọi đang phản hồi cuộc gọi khiếu nại của khách.' },
            { stem: 'What is mentioned about a replacement table?', opts: ['It costs more.', 'It is a different color.', 'It will take about two weeks.', 'It is already in stock.'], a: 2, why: '“The replacement would take about two weeks.”' },
            { stem: 'What does the speaker ask the listener to do?', opts: ['Visit a store', 'Return the table', 'Send a photograph', 'Call her back'], a: 3, why: '“Please call me back … and let me know which you prefer.”' },
          ],
        },
        {
          id: 'p4-3', gist: 'Hướng dẫn viên bảo tàng khoa học giới thiệu tour 90 phút, quy định chụp ảnh và vé robot miễn phí cho trẻ dưới 12.',
          audio: [
            { v: N, t: 'Questions 37 through 39 refer to the following tour information.', gap: 1.0 },
            { v: 'william', t: 'Welcome to the Harbor Science Museum. My name is Carlos, and I’ll be your guide this morning. Our tour will last about ninety minutes and will take us through three exhibits: marine biology, renewable energy, and space exploration. Please note that photography is permitted in all areas except the space gallery, where some of the displays are sensitive to light. If you’d like to try the interactive robot demonstration, tickets are available at the front desk, and they’re free for visitors under twelve. Now, let’s begin.', gap: 0.5 },
          ],
          script: [['', 'Welcome to the Harbor Science Museum. My name is Carlos, and I’ll be your guide this morning. Our tour will last about ninety minutes and will take us through three exhibits: marine biology, renewable energy, and space exploration. Please note that photography is permitted in all areas except the space gallery, where some of the displays are sensitive to light. If you’d like to try the interactive robot demonstration, tickets are available at the front desk, and they’re free for visitors under twelve. Now, let’s begin.']],
          qs: [
            { stem: 'Where is the talk taking place?', opts: ['At an aquarium', 'At a university', 'At a science museum', 'At an airport'], a: 2, why: '“Welcome to the Harbor Science Museum.”' },
            { stem: 'What is restricted in the space gallery?', opts: ['Taking photographs', 'Using phones', 'Bringing food', 'Walking in groups'], a: 0, why: 'Chụp ảnh được phép “except the space gallery” vì đồ trưng bày nhạy sáng.' },
            { stem: 'What is available for free to some visitors?', opts: ['Guided maps', 'Souvenirs', 'Parking', 'Robot demonstration tickets'], a: 3, why: 'Vé xem robot miễn phí cho khách dưới 12 tuổi.' },
          ],
        },
      ],
    },
  ],
};
